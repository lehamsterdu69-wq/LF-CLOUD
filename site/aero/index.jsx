// Fond animé du bandeau d'accueil, aux couleurs du logo (nuit, bleu du cercle, blanc).
import { render } from 'preact';
import AeroShards from './AeroShards.jsx';

const host = document.getElementById('aero');

if (host && 'gpu' in navigator) {
  const small = window.matchMedia('(max-width: 800px)').matches;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  render(
    <AeroShards
      shardColor="#0066f0"
      accentColor="#ffffff"
      placement={small ? 'full' : 'right'}
      count={small ? 600 : 1100}
      dpr={small ? 1.25 : 1.6}
      depthOfField={0.75}
      grain={0.04}
      vignette={0.3}
      paused={still}
      intro={!still}
      onError={() => host.remove()}
    />,
    host
  );
}
