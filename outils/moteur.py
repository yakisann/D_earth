"""Transforme le jeu d'origine (origine/jeu.js, compilé) en moteur pour la version PC : site/moteur/moteur.js.
La simulation n'est pas modifiée. On coupe seulement l'affichage du téléphone et on expose les fonctions utiles dans window.GR.
Les noms courts sont ceux du fichier compilé : si origine/jeu.js change, ils sont à retrouver (la fabrication s'arrête alors avec une erreur)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
s = (R/'origine/jeu.js').read_text('utf-8')
def remplace(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70]); s = s.replace(a, b)
EXPORTS = dict(
  # affichage
  q='q', Fragment='v', useState='y', useEffect='Fe', useLayout='Ie', useRef='Le', useMemo='Re', Icone='EI', Pastille='DI', Bouton='Z', Carte='Q', Ligne='kI', Jauge='AI', JaugeTexte='MI',
  Onglets='tL', Segments='NI', Courbe='lR', Nombre='oR', Scene='MR', Avatar='sL', Visage='oL', Bande='DN', Echelle='uL', Ruban='PL', Protege='AJ', Fiches='mL', Evenement='eR', Nego='EL', Messages='vL', Cernes='OK',
  couleur='jI', image='wN',
  # partie en cours et navigation
  J='J', utiliser='sF', rafraichir='oF', aller='xF', retour='TF', fiche='hF', fermer='_F', preferences='cF', ecrans='kJ', infos='dL', occupe='IF', sauter='eI', verifieFin='pI', quitter='mI', dire='mF', resultat='_L', agir='Y',
  VITESSES='OF', son='tF', personne='hK', aFaire='oI', aVenir='LR', dansJours='RR', situation='ez', constantes='jR',
  # simulation
  euro='X', euroCourt='_I', nombre='xI', pluriel='So', maj='Co', date='On', heure='wn', duree='An', jours='rn', jourSemaine='ln', ymd='w', cleMois='fn',
  age='E', prix='T', patrimoine='ar', liquide='br', budget='Lr', rang='AN', ville='At', VILLES='kt', gens='tK', amour='nK', memoire='ec', creer='wz', avancer='aO', activites='Lc', faisables='Rc', faireNon='tb', faireWhy='ib', faire='ab', dormir='ob',
  EVENEMENTS='()=>gm', NOMS_FLUX='ur', FAMILLES='zc', COMPETENCES='zr', ATTRIBUTS='Rr', donnees='jO', biens='mf', emploi='up', politique='p4', metier='aK', lien='oK', titre='mm', categories='zR', sauver='lI')
expo = 'window.GR={' + ','.join(f'{k}:{v}' for k, v in EXPORTS.items()) + ',ongletLogement:e=>{eG=e},lancer:function(e){(e&&IF())||((J.play=e),e||(J.skip=!1),(AF=0),tF(`tap`),oF())}}'
remplace('xe(q(function(){let e=sF(),t=e.route.id,n=kJ[t]??nz;', expo + ',window.PC_INIT(window.GR),xe(q(function(){return q(window.PC.Racine,{});let e=sF(),t=e.route.id,n=kJ[t]??nz;')
remplace('function fL({title:e,tabs:t=!0,right:n}){', 'function fL({title:e,tabs:t=!0,right:n}){if(window.PC)return q(window.PC.Entete,{titre:e,droite:n});')
# textes d'aide : la version PC n'a pas les mêmes emplacements
remplace('` en bas de l’écran. Quatre vitesses', '` en haut de l’écran, ou sur la barre d’espace. Quatre vitesses (touches 1 à 4)')
remplace('« Vie, Temps »', '« Ma vie, Ma semaine »'); remplace('`Vie, Temps`', '`Ma vie, Ma semaine`')
# « Louer ici » et « Acheter ici » depuis la carte ouvrent la ville choisie
remplace('y(e.home.city)', 'y(window.PC?.marche??e.home.city)', s.count('y(e.home.city)'))
# images à côté du moteur, y compris en ouvrant le fichier sans serveur
remplace('import.meta.url', 'GRBASE', s.count('import.meta.url'))
remplace('!eP()&&!tP()&&navigator.serviceWorker&&window', '!1&&window')
# sauvegardes à part de celles du jeu d'origine
remplace('life-zero-legacy', 'd-earth')
s = re.sub(r'life:(hist:|palmares|prefs|quotes|save:)', r'd-earth:\1', s)
# style de départ de la version PC
remplace('{style:`normal`,theme:`auto`', '{style:`vice`,theme:`dark`')
s = '/* Fait par outils/moteur.py : ne pas modifier à la main. */\n(()=>{"use strict";const GRBASE=new URL("moteur/x",document.baseURI).href;\n' + s + '\n})();\n'
(R/'site/moteur/moteur.js').write_text(s, 'utf-8', newline='\n')
(R/'site/moteur/moteur.css').write_text((R/'origine/jeu.css').read_text('utf-8'), 'utf-8', newline='\n')
print('moteur.js', len(s)//1024, 'Ko')
