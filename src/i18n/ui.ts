/** All UI copy, one key per string. Romanian is the source; Russian is
 *  filled in before launch. `t()` falls back to Romanian for any key that
 *  has no Russian yet, so a half-translated site never shows a blank. */

export const locales = ['ro', 'ru'] as const;
export type Locale = (typeof locales)[number];

export const ui = {
  ro: {
    'nav.portofoliu': 'Portofoliu',
    'nav.tapiserii': 'Tapiserii',
    'nav.consultare': 'Consultare',
    'nav.despre': 'Despre',
    'nav.atelier': 'Atelier',
    'nav.util': 'Navigare utilitară',
    'menu.loc': 'Chișinău · atelier pe programare',

    'hero.eyebrow': 'Tapiserie premium · la comandă',
    'hero.l1': 'Vise',
    'hero.l2': 'Țesute',
    'hero.cta': 'Vezi portofoliul',
    'hero.scroll': 'Derulați pentru a descoperi',

    'stmt.l1': 'Țesut la comandă',
    'stmt.l2': 'pentru fiecare client',
    'stmt.body': 'Fiecare panou pornește de la o discuție despre spațiu, lumină și materialul potrivit. Firul este ales și vopsit pentru proiect, iar țesutul se face manual, în atelier, pe război vertical.',

    'marq.l1': 'Descoperă',
    'marq.l2': 'Lucrările',

    'stage.tap.eyebrow': 'Colecție',
    'stage.tap.l1': 'Tapiserii',
    'stage.tap.l2': 'de autor',
    'stage.cur.eyebrow': 'Atelier · grupe de cinci',
    'stage.cur.l1': 'Cursuri &',
    'stage.cur.l2': 'masterclass',
    'stage.con.eyebrow': 'Serviciu · ședință de 90 de minute',
    'stage.con.l1': 'Consultare',
    'stage.con.l2': 'de interior',
    'stage.cta': 'Explorează',
    'stage.lucrari': 'lucrări',

    'idx.titlu': 'Portofoliu',
    'idx.sub': 'de lucrări',
    'idx.toate': 'Toate',
    'idx.tapiserie': 'Tapiserie',
    'idx.video': 'Video',
    'idx.cursuri': 'Cursuri',
    'idx.pauza': 'Pauză',
    'idx.porneste': 'Pornește',
    'idx.deriva': 'Lucrări, bandă în mișcare',

    'wd.next': 'Lucrarea următoare',
    'wd.inapoi': 'Înapoi la portofoliu',
    'wd.dim': 'Dimensiuni',
    'wd.mat': 'Materiale',
    'wd.an': 'An',
    'wd.tip': 'Tip',
    'wd.necunoscut': 'De confirmat',

    'foot.atelier': 'Atelier',
    'foot.legal': 'Legal',
    'foot.urmareste': 'Urmărește',
    'foot.termeni': 'Termeni',
    'foot.confidentialitate': 'Confidențialitate',
    'foot.drepturi': 'Toate drepturile rezervate',

    'nav.acasa': 'Acasă',
    'nav.galerie': 'Galerie',
    'nav.comanda': 'Comandă',
    'nav.cursuri': 'Cursuri',
    'nav.artista': 'Artista',
    'nav.contact': 'Contact',
    'nav.meniu': 'Meniu',
    'nav.inchide': 'Închide',
    'nav.acasa.aria': 'Vise Țesute — acasă',

    'site.titlu': 'Vise Țesute — atelier de tapiserie, Chișinău',
    'site.descriere':
      'Olga Tabun țese manual, la comandă, piese unice de artă textilă. Atelier de tapiserie în Chișinău.',

    'hero.kicker': 'Atelier de tapiserie · Chișinău',
    'hero.titlu': 'Artă țesută, făcută pentru a fi moștenită.',

    'intro.1': 'Olga Tabun țese manual, la comandă, piese unice de artă textilă.',
    'intro.2': 'Fiecare lucrare cere săptămâni la războiul de țesut.',
    'intro.3': 'Fibre naturale, semnătura creatoarei.',

    'lucrari.eticheta': 'Lucrări',
    'lucrari.studii': 'Studii pictate',
    'lucrari.tapiserii': 'Tapiserii',
    'lucrari.nota':
      'Studii pictate pentru tapiserii. Fiecare piesă începe aici — guașă, ulei și aplicații pe hârtie — cu mult înainte de a ajunge la războiul de țesut.',
    'lucrari.toate': 'Vezi toate lucrările',
    'lucrari.pauza': 'Pauză',
    'lucrari.porneste': 'Pornește',
    'lucrari.banda': 'Lucrări, bandă în mișcare',

    'disp.disponibila': 'Disponibilă',
    'disp.editie-limitata': 'Ediție limitată',
    'disp.colectie-privata': 'În colecție privată',
    'disp.la-comanda': 'La comandă',

    'comanda.eticheta': 'Drumul comenzii',
    'comanda.intro': 'O piesă gândită pentru un singur perete.',
    'comanda.pas1.titlu': 'Brieful',
    'comanda.pas1.text': 'Peretele, lumina, dimensiunea. O conversație scurtă și patru întrebări.',
    'comanda.pas2.titlu': 'Studiul',
    'comanda.pas2.text': 'O lucrare pictată de mână, în culoarea și scara camerei. Din ea se naște tapiseria.',
    'comanda.pas3.titlu': 'Țesutul',
    'comanda.pas3.text': 'Săptămâni la războiul de țesut. Primiți imagini pe parcurs.',
    'comanda.pas4.titlu': 'Livrarea',
    'comanda.pas4.text': 'Piesa ajunge gata de montat, cu sistem de prindere și note de îngrijire.',
    'comanda.pret': 'Fiecare piesă este cotată individual. Fără reduceri și fără serii.',
    'comanda.termen': 'Următoarea piesă începe în martie 2027.',

    'cursuri.eticheta': 'Cursuri',
    'cursuri.intro': 'Cursuri de tapiserie în grupuri de maximum cinci, la atelier, în Chișinău.',
    'cursuri.incluse': 'Materialele sunt incluse.',
    'cursuri.sub':
      'Lucrați la un război de țesut adevărat, de la urzeală până la piesa pe care o duceți acasă.',
    'cursuri.ore': 'ore',
    'cursuri.persoane': 'persoane',
    'cursuri.lei': 'lei',
    'cursuri.vezi': 'Vezi cursurile',
    'cursuri.format.atelier': 'Atelier',
    'cursuri.format.curs': 'Curs',
    'cursuri.format.o-zi': 'O zi',
    'cursuri.format.privat': 'Privat',
    'cursuri.format.sezonier': 'Sezonier',

    'artista.eticheta': 'Artista',
    'artista.scurt':
      'Olga Tabun lucrează la Chișinău. Pictează studiul, apoi îl țese — de la culoare la fir, cu mâna ei, de la un capăt la altul.',
    'artista.mai-mult': 'Despre Olga',
    'artista.citat':
      'Lucrările Olgăi Tabun nu decorează un perete, îl închid. Este o pictură care se poate atinge.',
    'artista.sursa': 'Publicație · An',

    'provenienta.eticheta': 'Proveniență',
    'provenienta.text':
      'Lână, in, cânepă și mătase. Fibre alese pentru felul în care țin culoarea și pentru cum se așază în timp. O lucrare țesută corect trece prin mai multe generații decât casa în care atârnă.',

    'contact.eticheta': 'Contact',
    'contact.titlu': 'Spuneți-mi despre perete. Restul îl gândim împreună.',
    'contact.cta': 'Scrie-mi pentru o comandă',
    'contact.intro': 'Patru întrebări scurte. Răspund în două zile lucrătoare.',

    'form.despre': 'Despre ce este vorba?',
    'form.despre.comanda': 'O lucrare la comandă',
    'form.despre.curs': 'Un curs',
    'form.nume': 'Numele dumneavoastră',
    'form.email': 'Adresa de e-mail',
    'form.telefon': 'Telefon',
    'form.telefon.opt': 'opțional',
    'form.mesaj': 'Altceva ce ar trebui să știu',
    'form.trimite': 'Trimite',
    'form.cine': 'Cine întreabă',
    'form.cine.proprietar': 'Proprietar',
    'form.cine.designer': 'Designer de interior',
    'form.cine.colectionar': 'Colecționar',
    'form.perete': 'Peretele și dimensiunile aproximative',
    'form.perete.ph': 'Living, perete de nord, aproximativ 3 pe 2,5 metri',
    'form.cand': 'Când aveți nevoie de lucrare',
    'form.cand.ph': 'Fără termen anume / până în primăvară / pentru o dată anume',
    'form.buget': 'Intervalul de buget la care vă gândiți',
    'form.buget.alege': 'Alegeți un interval',
    'form.buget.1': 'Sub 10 000 lei',
    'form.buget.2': '10 000 – 20 000 lei',
    'form.buget.3': '20 000 – 40 000 lei',
    'form.buget.4': 'Peste 40 000 lei',
    'form.buget.5': 'Prefer să discutăm',
    'form.persoane': 'Câte persoane',
    'form.persoane.1': 'O persoană',
    'form.persoane.2': 'Două persoane',
    'form.persoane.grup': 'Grup privat',
    'form.perioada': 'Perioada preferată',
    'form.perioada.ph': 'O lună, un sezon, sau zilele care vă convin',
    'form.experienta': 'Experiență',
    'form.experienta.niciodata': 'Nu am țesut niciodată',
    'form.experienta.putina': 'Ceva experiență textilă',
    'form.experienta.practic': 'Practic deja',
    'form.eroare.nume': 'Am nevoie de un nume ca să știu cui răspund.',
    'form.eroare.email': 'Verificați adresa de e-mail — nu pot răspunde fără ea.',
    'form.eroare.despre': 'Alegeți despre ce este vorba.',
    'form.eroare.retea': 'Mesajul nu a plecat. Încercați din nou sau scrieți-mi direct.',
    'form.succes': 'Mesajul a ajuns. Vă răspund în două zile lucrătoare.',

    'footer.provenienta':
      'Țesut manual în Chișinău, din fibre naturale. Fiecare piesă poartă semnătura autoarei.',
    'footer.instagram': 'Instagram',
    'footer.loc': 'Chișinău, Moldova',

    'a11y.sari': 'Sari la conținut',
    'lang.ro': 'RO',
    'lang.ru': 'RU',
  },

  // Populated before launch. Every missing key falls back to Romanian.
  ru: {
    'nav.portofoliu': 'Портфолио',
    'nav.tapiserii': 'Гобелены',
    'nav.consultare': 'Консультация',
    'nav.despre': 'О нас',
    'nav.atelier': 'Ателье',
    'menu.loc': 'Кишинёв · ателье по записи',
    'hero.l1': 'Висе',
    'hero.l2': 'Цесуте',
    'idx.titlu': 'Портфолио',
    'foot.atelier': 'Ателье',
    'foot.legal': 'Правовая информация',
    'foot.urmareste': 'Следите',
    'nav.acasa': 'Главная',
    'nav.galerie': 'Галерея',
    'nav.comanda': 'Заказ',
    'nav.cursuri': 'Курсы',
    'nav.artista': 'Художница',
    'nav.contact': 'Контакты',
    'nav.meniu': 'Меню',
    'nav.inchide': 'Закрыть',
    'lang.ro': 'RO',
    'lang.ru': 'RU',
  },
} as const;

type RoKeys = keyof (typeof ui)['ro'];

export function useTranslations(locale: Locale) {
  return function t(key: RoKeys): string {
    const table = ui[locale] as Record<string, string>;
    return table[key] ?? ui.ro[key];
  };
}

/** GitHub Pages serves a project repo from /<repo>/, so every absolute path
 *  needs the base prefix. Empty string when deployed at a domain root, which
 *  is what Cloudflare Pages will give us later — the same code works on both. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix a path for the given locale. Romanian lives at the root. */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const withLocale = locale === 'ro' ? clean : `/ru${clean === '/' ? '' : clean}`;
  const out = `${BASE}${withLocale}`;
  return out === BASE ? `${BASE}/` : out;
}

/** Same, for files in /public — images, the wordmark. */
export function asset(path: string): string {
  return `${BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Pick the right side of a { ro, ru } content field, falling back. */
export function pick(
  field: { ro: string; ru?: string } | undefined,
  locale: Locale,
): string {
  if (!field) return '';
  return (locale === 'ru' && field.ru) || field.ro;
}
