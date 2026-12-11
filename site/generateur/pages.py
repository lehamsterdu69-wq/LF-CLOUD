# Génère les pages, sitemap.xml, llms.txt, et la barre, le contenu et le pied de page de l’accueil de lfcloud.fr.
# Usage depuis la racine du dépôt : python3 site/generateur/pages.py
import html
import json
import re
from pathlib import Path

from contenu import METIERS, PAGES, SERVICES

SITE = Path(__file__).resolve().parent.parent
BASE = "https://lfcloud.fr"
DATE = "2026-12-08"  # à avancer quand le contenu change (sert au sitemap)
CSS = "/style.css?v=17"
JS = "/main.js?v=7"
WHATSAPP = "https://wa.me/33482534425?text=Bonjour%20LF%20Cloud%2C%20"
PAR_SLUG = {p["slug"]: p for p in PAGES}
BLOCS = Path(__file__).resolve().parent / "blocs"  # grands blocs partagés entre l’accueil et les pages
MENU = [("services", "Services"), ("methode", "Méthode"), ("a-propos", "L’équipe"), ("faq", "FAQ")]
SOUS_SERVICES = {s for s, _ in SERVICES + METIERS}
ACCUEIL = ["hero", "offres", "pourquoi", "equipe"]


def e(texte):
    return html.escape(texte, quote=True)


def json_ld(donnees):
    return '<script type="application/ld+json">' + json.dumps(donnees, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"


def bloc(nom):
    return (BLOCS / f"{nom}.html").read_text(encoding="utf-8")


def barre(slug=""):
    def courant(cible):
        if slug == cible:
            return ' aria-current="page"'
        return ' aria-current="true"' if cible == "services" and slug in SOUS_SERVICES else ""

    liens = "".join(f'<a href="/{s}/"{courant(s)}>{e(t)}</a>' for s, t in MENU)
    return f"""<header class="top">
  <div class="top-in">
    <a class="brand" href="/"><img src="/assets/logo.webp" width="240" height="197" alt=""><span>LF&nbsp;Cloud</span></a>
    <nav class="menu" aria-label="Navigation principale"><div class="pill">{liens}</div></nav>
    <a class="btn btn-dark" href="/contact/"{courant("contact")}>Nous contacter</a>
  </div>
</header>"""


def offres_intro():
    """Les offres en version courte pour l’accueil : le détail est sur /services/."""
    texte, n = re.subn(r'\s*<ul class="points">.*?</ul>', "", bloc("offres"), flags=re.S)
    assert n == 3, "listes des offres introuvables"
    bouton = '<p class="suite"><a class="btn btn-main" href="/services/">Voir tous nos services <span aria-hidden="true">→</span></a></p>'
    texte, n = re.subn(r'(<p class="autre">.*?</p>\n)', lambda m: m.group(1) + "    " + bouton + "\n", texte, flags=re.S)
    assert n == 1, "fin des offres introuvable"
    return texte


def appel_contact(revele="", faq=False):
    question = '\n  <a class="vers-faq" href="/faq/">Lire les questions fréquentes</a>' if faq else ""
    return f"""<section class="panel dark appel" aria-labelledby="t-appel">
  <div class="wrap article"{revele}><h2 id="t-appel">Parlons de votre entreprise</h2>
  <p>Écrivez-nous sur WhatsApp et décrivez-nous votre activité en quelques lignes, nous vous répondons.</p>
  <div class="actions"><a class="btn btn-wa" href="{WHATSAPP}" rel="noopener">Écrire sur WhatsApp <span aria-hidden="true">→</span></a><a class="btn btn-light" href="/contact/">Autres moyens de contact</a></div>{question}</div>
</section>
"""


def pied():
    def liste(titre, liens):
        items = "".join(f'<li><a href="{h}">{e(t)}</a></li>' for h, t in liens)
        return f'<div><p class="foot-titre">{e(titre)}</p><ul>{items}</ul></div>'

    colonnes = (
        liste("Services", [(f"/{s}/", t) for s, t in SERVICES])
        + liste("Pour qui", [(f"/{s}/", t) for s, t in METIERS])
        + liste("LF Cloud", [("/", "Accueil"), ("/services/", "Nos services"), ("/methode/", "Notre méthode"), ("/a-propos/", "À propos de nous"), ("/faq/", "Questions fréquentes"), ("/contact/", "Contact"), ("/mentions-legales/", "Mentions légales")])
    )
    return f"""<footer class="panel dark">
  <div class="wrap">
    <nav class="foot" aria-label="Plan du site">{colonnes}</nav>
    <p>LF Cloud, prestataire IA à Lyon. Téléphone : <a href="tel:+33482534425">04&nbsp;82&nbsp;53&nbsp;44&nbsp;25</a> · <a href="{WHATSAPP}" rel="noopener">Écrire sur WhatsApp</a>. Entreprise en cours de création.</p>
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
    appel = "" if page["slug"] in ("mentions-legales", "contact") else appel_contact()
    principal = f"""<section class="panel white">
  <div class="wrap article prose">
{chr(10).join(corps)}
  </div>
</section>
"""
    if not page["sections"] and not page["faq"]:
        principal = ""
    if page.get("equipe"):
        tuiles = "".join(
            f'<article class="person"><div class="portrait"><img src="/assets/{image}.webp" width="720" height="720" alt="Portrait dessiné de {e(nom)}"></div>'
            f'<h2>{e(nom)}</h2><p class="role">Co-PDG</p><p class="spec">{e(domaine)}</p>'
            + '<ul class="tags">' + "".join(f"<li>{e(t)}</li>" for t in tags) + "</ul>"
            + f'<a class="btn btn-dark" href="/contact/?pour={image}">Écrire à {e(nom.split()[0])}</a></article>'
            for image, nom, domaine, tags in page["equipe"])
        principal = f"""<section class="panel white" aria-label="Les deux associés">
  <div class="wrap duo">{tuiles}</div>
</section>
""" + principal
    principal = "".join(bloc(n) for n in page.get("avant", [])) + principal + "".join(bloc(n) for n in page.get("apres", []))
    entete = "" if page.get("sans_entete") else f"""<section class="panel dark entete">
  <div class="wrap article">
    <p class="fil"><a href="/">Accueil</a> <span aria-hidden="true">/</span> {e(page['court'])}</p>
    <p class="kicker">{e(page['kicker'])}</p>
    <h1>{e(page['h1'])}</h1>
    <p class="lead">{e(page['intro'])}</p>
  </div>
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

{barre(page["slug"])}

<main id="contenu">
{entete}{principal}{voir}{appel}</main>

{pied()}
</body>
</html>
"""


def llms_txt():
    """Résumé du site pour les assistants d’IA (https://llmstxt.org), tiré des pages pour rester à jour."""
    def lignes(slugs):
        return "".join(f"- [{PAR_SLUG[s]['titre'].removesuffix(' | LF Cloud')}]({BASE}/{s}/) : {PAR_SLUG[s]['description']}\n" for s in slugs)

    return (
        "# LF Cloud\n\n"
        "> LF Cloud aide les entreprises de Lyon, surtout les TPE et PME, à mettre l’IA en place : conseil, IA sur mesure, "
        "IA en local, formation des équipes et création de sites internet. Les prix sont indicatifs et il n’y a pas de devis en ligne : "
        "tout commence par un échange gratuit, par écrit, via la page Contact.\n\n"
        f"- [Accueil]({BASE}/) : présentation de LF Cloud et des offres.\n\n"
        "## Services\n\n" + lignes([s for s, _ in SERVICES]) +
        "\n## Pour quels métiers\n\n" + lignes([s for s, _ in METIERS]) +
        "\n## Informations\n\n" + lignes(["methode", "a-propos", "faq", "contact", "mentions-legales"])
    )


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

    (SITE / "llms.txt").write_text(llms_txt(), encoding="utf-8")

    accueil = SITE / "index.html"
    texte = accueil.read_text(encoding="utf-8")
    texte, n = re.subn(r"<footer class=\"panel dark\">.*?</footer>", lambda _: pied(), texte, flags=re.S)
    assert n == 1, "pied de page de l’accueil introuvable"
    texte, n = re.subn(r"<header class=\"top\">.*?</header>", lambda _: barre(), texte, flags=re.S)
    assert n == 1, "barre de l’accueil introuvable"
    corps = "\n".join(offres_intro() if n == "offres" else bloc(n) for n in ACCUEIL) + "\n" + appel_contact(" data-reveal", faq=True)
    texte, n = re.subn(r"<main id=\"contenu\">.*?</main>", lambda _: f'<main id="contenu">\n\n{corps}\n</main>', texte, flags=re.S)
    assert n == 1, "contenu de l’accueil introuvable"
    accueil.write_text(texte, encoding="utf-8")
    print(len(PAGES), "pages,", len(urls), "adresses dans le sitemap")


if __name__ == "__main__":
    main()
