# Génère les pages secondaires, sitemap.xml et le pied de page commun de lfcloud.fr.
# Usage depuis la racine du dépôt : python3 site/generateur/pages.py
import html
import json
import re
from pathlib import Path

from contenu import METIERS, PAGES, SERVICES

SITE = Path(__file__).resolve().parent.parent
BASE = "https://lfcloud.fr"
DATE = "2026-12-08"  # à avancer quand le contenu change (sert au sitemap)
CSS = "/style.css?v=11"
JS = "/main.js?v=6"
PAR_SLUG = {p["slug"]: p for p in PAGES}


def e(texte):
    return html.escape(texte, quote=True)


def json_ld(donnees):
    return '<script type="application/ld+json">' + json.dumps(donnees, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"


def pied():
    def liste(titre, liens):
        items = "".join(f'<li><a href="{h}">{e(t)}</a></li>' for h, t in liens)
        return f'<div><p class="foot-titre">{e(titre)}</p><ul>{items}</ul></div>'

    colonnes = (
        liste("Services", [(f"/{s}/", t) for s, t in SERVICES])
        + liste("Pour qui", [(f"/{s}/", t) for s, t in METIERS])
        + liste("LF Cloud", [("/", "Accueil"), ("/a-propos/", "À propos de nous"), ("/faq/", "Questions fréquentes"), ("/#ecrire", "Contact"), ("/mentions-legales/", "Mentions légales")])
    )
    return f"""<footer class="panel dark">
  <div class="wrap">
    <nav class="foot" aria-label="Plan du site">{colonnes}</nav>
    <p>LF Cloud, prestataire IA à Lyon. Entreprise en cours de création.</p>
    <p>LF&nbsp;Cloud n’est affiliée ni à Anthropic, éditeur de Claude, ni aux éditeurs des autres outils cités.</p>
  </div>
</footer>"""


def donnees_structurees(page, url):
    graphe = [{
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Accueil", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": page["court"], "item": url},
        ],
    }]
    service = page.get("service")
    if service:
        bloc = {
            "@type": "Service", "name": service["nom"], "url": url, "description": page["description"],
            "provider": {"@type": "Organization", "@id": BASE + "/#organisation", "name": "LF Cloud", "url": BASE + "/"},
            "areaServed": {"@type": "City", "name": "Lyon"},
        }
        graphe.append(bloc)
    if page["slug"] == "faq":
        graphe.append({"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in page["faq"]]})
    return json_ld({"@context": "https://schema.org", "@graph": graphe})


def rendre(page):
    url = f"{BASE}/{page['slug']}/"
    corps = []
    if page.get("prix"):
        libelle, montant, note = page["prix"]
        corps.append(f'<p class="tarif"><span>{e(libelle)}</span> <b>{e(montant)}</b> <span>{e(note)}</span></p>')
    for titre, contenu in page["sections"]:
        corps.append(f"<h2>{e(titre)}</h2>\n{contenu}")
    if page["faq"]:
        if page["sections"]:
            corps.append("<h2>Questions fréquentes</h2>")
        corps.append('<div class="faq">' + "".join(
            f"<details><summary>{e(q)}</summary><p>{e(r)}</p></details>" for q, r in page["faq"]) + "</div>")
    voir = ""
    if page["voir"]:
        cartes = "".join(
            f'<li><a href="/{s}/"><span>{e(PAR_SLUG[s]["court"])}</span><span aria-hidden="true">→</span></a></li>' for s in page["voir"])
        voir = f"""<section class="panel tint" aria-labelledby="t-voir">
  <div class="wrap article"><h2 id="t-voir">À lire aussi</h2><ul class="needs voir">{cartes}</ul></div>
</section>
"""
    appel = ""
    if page["slug"] != "mentions-legales":
        appel = """<section class="panel dark appel" aria-labelledby="t-appel">
  <div class="wrap article"><h2 id="t-appel">Parlons de votre entreprise</h2>
  <p>Décrivez-nous votre activité en quelques lignes, nous vous répondons.</p>
  <a class="btn btn-light" href="/#ecrire">Nous écrire <span aria-hidden="true">→</span></a></div>
</section>
"""
    principal = f"""<section class="panel white">
  <div class="wrap article prose">
{chr(10).join(corps)}
  </div>
</section>
"""
    if page.get("equipe"):
        tuiles = "".join(
            f'<article class="person"><div class="portrait"><img src="/assets/{image}.webp" width="720" height="720" alt="Portrait dessiné de {e(nom)}"></div>'
            f'<h2>{e(nom)}</h2><p class="role">Co-PDG</p><p class="spec">{e(domaine)}</p></article>'
            for image, nom, domaine in page["equipe"])
        principal = f"""<section class="panel white" aria-label="Les deux associés">
  <div class="wrap duo">{tuiles}</div>
</section>
"""
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(page['titre'])}</title>
<meta name="description" content="{e(page['description'])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="LF Cloud">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="{e(page['titre'])}">
<meta property="og:description" content="{e(page['description'])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/assets/partage.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#031b4e">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="stylesheet" href="{CSS}">
{donnees_structurees(page, url)}
<script src="{JS}" defer></script>
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>

<header class="top">
  <div class="top-in">
    <a class="brand" href="/"><img src="/assets/logo.webp" width="240" height="197" alt=""><span>LF&nbsp;Cloud</span></a>
    <nav aria-label="Navigation principale">
      <div class="pill"><a href="/#services">Services</a><a href="/#methode">Méthode</a><a href="/faq/">FAQ</a></div>
      <a class="btn btn-dark" href="/#ecrire">Nous contacter</a>
    </nav>
  </div>
</header>

<main id="contenu">
<section class="panel dark entete">
  <div class="wrap article">
    <p class="fil"><a href="/">Accueil</a> <span aria-hidden="true">/</span> {e(page['court'])}</p>
    <p class="kicker">{e(page['kicker'])}</p>
    <h1>{e(page['h1'])}</h1>
    <p class="lead">{e(page['intro'])}</p>
  </div>
</section>

{principal}{voir}{appel}</main>

{pied()}
</body>
</html>
"""


def main():
    for page in PAGES:
        dossier = SITE / page["slug"]
        dossier.mkdir(exist_ok=True)
        (dossier / "index.html").write_text(rendre(page), encoding="utf-8")

    urls = [BASE + "/"] + [f"{BASE}/{p['slug']}/" for p in PAGES]
    plan = "".join(f"  <url><loc>{u}</loc><lastmod>{DATE}</lastmod></url>\n" for u in urls)
    (SITE / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + plan + "</urlset>\n",
        encoding="utf-8")

    accueil = SITE / "index.html"
    texte = accueil.read_text(encoding="utf-8")
    texte, n = re.subn(r"<footer class=\"panel dark\">.*?</footer>", lambda _: pied(), texte, flags=re.S)
    assert n == 1, "pied de page de l’accueil introuvable"
    accueil.write_text(texte, encoding="utf-8")
    print(len(PAGES), "pages,", len(urls), "adresses dans le sitemap")


if __name__ == "__main__":
    main()
