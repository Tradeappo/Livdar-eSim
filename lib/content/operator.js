// Who operates LIVDAR, as a legal person. One record, kept apart from the code.
//
// The record is not in this public repository. The release build receives it in
// LIVDAR_OPERATOR (JSON), normally through the git-ignored file
// .env.production.local; the private app repository holds the original and
// writes that file. To move LIVDAR to another company, in any country, change
// that one record and build again: nothing here names a country or a legal form.
//
//   { "name": "...", "form": {"en","de","ro"},
//     "details": [ { "label": {"en","de","ro"}, "value": "..." or {"en","de","ro"} } ] }
//
// Only the privacy pages show it. Without it they say so and claim nothing.
export function parseOperator(raw) {
  if (!raw) return null;
  const o = JSON.parse(raw);
  const each = (v) => (typeof v === 'string' ? !!v : v && ['en', 'de', 'ro'].every((l) => v[l]));
  if (!o.name || !each(o.form) || !Array.isArray(o.details) || !o.details.length || !o.details.every((d) => each(d.label) && each(d.value))) {
    throw new Error('LIVDAR_OPERATOR is incomplete');
  }
  return o;
}

export const OPERATOR = parseOperator(process.env.LIVDAR_OPERATOR);

const TEXT = {
  en: {
    runs: (o, f) => `LIVDAR is operated by ${o}, ${f}. It is the controller of the small amount of personal data described below.`,
    none: 'The operator of LIVDAR is the controller of the small amount of personal data described below. This copy of the page was built without the operator’s registration details; the published page states them here.',
    write: (e) => `For any question about this policy or about your data, write to ${e}.`,
  },
  de: {
    runs: (o, f) => `LIVDAR wird von ${o} betrieben, ${f}. Sie ist für die unten beschriebene, sehr begrenzte Verarbeitung verantwortlich.`,
    none: 'Verantwortlich für die unten beschriebene, sehr begrenzte Verarbeitung ist der Betreiber von LIVDAR. Diese Fassung der Seite wurde ohne die Registerangaben des Betreibers erstellt; die veröffentlichte Seite nennt sie hier.',
    write: (e) => `Bei Fragen zu dieser Erklärung oder zu Ihren Daten schreiben Sie an ${e}.`,
  },
  ro: {
    runs: (o, f) => `LIVDAR este operat de ${o}, ${f}. Ea este operatorul pentru puținele date descrise mai jos.`,
    none: 'Operatorul pentru puținele date descrise mai jos este cel care administrează LIVDAR. Această copie a paginii a fost construită fără datele lui de înregistrare; pagina publicată le arată aici.',
    write: (e) => `Pentru orice întrebare despre politica aceasta sau despre datele tale, scrie la ${e}.`,
  },
};

export function controllerText(locale, email, operator = OPERATOR) {
  const t = TEXT[locale];
  const say = (v) => (typeof v === 'string' ? v : v[locale]);
  return operator
    ? [t.runs(operator.name, say(operator.form)), operator.details.map((d) => `${say(d.label)}: ${say(d.value)}.`).join(' '), t.write(email)]
    : [t.none, t.write(email)];
}
