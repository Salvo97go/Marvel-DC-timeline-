/*
 * Fashion Longbox data: the magazines, their editors, and key issues.
 *
 * Only facts we're confident about are filled in here. Everything else is
 * left blank on purpose, so it can be found and added while hunting issues.
 *
 * magazines[]: id, title, country, publisher, founded, ended (null = still
 *   running), color (masthead), editors [{ name, from, to }], note.
 * issues[]: mag, date "YYYY-MM", cover (who or what is on it), photographer,
 *   note. The season comes from the month (see seasons below).
 */
window.FASHION = {
  // Which issue months count as each season. A January issue counts as the
  // previous year's Christmas issue (many magazines publish Dec/Jan).
  seasons: [
    { id: 'spring', label: 'Spring', months: [3], hint: 'March issue' },
    { id: 'easter', label: 'Easter', months: [4], hint: 'April issue' },
    { id: 'summer', label: 'Summer', months: [6, 7, 8], hint: 'June, July or August issue' },
    { id: 'fall', label: 'Fall', months: [9], hint: 'September issue' },
    { id: 'christmas', label: 'Christmas', months: [12, 1], hint: 'December or Dec/Jan issue' }
  ],

  magazines: [
    {
      id: 'vogue-us', title: 'Vogue', country: 'US', publisher: 'Condé Nast', founded: 1892, ended: null, color: '#111111',
      editors: [
        { name: 'Edna Woolman Chase', from: 1914, to: 1952 },
        { name: 'Jessica Daves', from: 1952, to: 1962 },
        { name: 'Diana Vreeland', from: 1963, to: 1971 },
        { name: 'Grace Mirabella', from: 1971, to: 1988 },
        { name: 'Anna Wintour', from: 1988, to: 2025 },
        { name: 'Chloe Malle', from: 2025, to: null }
      ],
      note: 'Founded as a weekly society paper in New York; bought by Condé Nast in 1909. Its September issue is the biggest of the year.'
    },
    {
      id: 'harpers-bazaar', title: "Harper's Bazaar", country: 'US', publisher: 'Hearst', founded: 1867, ended: null, color: '#1a1a1a',
      editors: [
        { name: 'Carmel Snow', from: 1934, to: 1958 },
        { name: 'Nancy White', from: 1958, to: 1971 },
        { name: 'Liz Tilberis', from: 1992, to: 1999 },
        { name: 'Glenda Bailey', from: 2001, to: 2020 },
        { name: 'Samira Nasr', from: 2020, to: null }
      ],
      note: "America's first fashion magazine, launched as Harper's Bazar. Diana Vreeland was its fashion editor and Alexey Brodovitch its art director under Carmel Snow."
    },
    {
      id: 'british-vogue', title: 'British Vogue', country: 'UK', publisher: 'Condé Nast', founded: 1916, ended: null, color: '#2b2b2b',
      editors: [
        { name: 'Alexandra Shulman', from: 1992, to: 2017 },
        { name: 'Edward Enninful', from: 2017, to: 2023 },
        { name: 'Chioma Nnadi', from: 2024, to: null }
      ],
      note: "Vogue's first edition outside the US, started during the First World War when shipping copies across the Atlantic became hard."
    },
    {
      id: 'vogue-paris', title: 'Vogue Paris', country: 'France', publisher: 'Condé Nast', founded: 1920, ended: null, color: '#3a2e2a',
      editors: [
        { name: 'Carine Roitfeld', from: 2001, to: 2011 },
        { name: 'Emmanuelle Alt', from: 2011, to: 2021 },
        { name: 'Eugénie Trochu', from: 2021, to: null }
      ],
      note: 'Known for its December/January issue, traditionally handed to a guest editor. Renamed Vogue France in 2021.'
    },
    {
      id: 'vogue-italia', title: 'Vogue Italia', country: 'Italy', publisher: 'Condé Nast', founded: 1964, ended: null, color: '#5a1f1f',
      editors: [
        { name: 'Franca Sozzani', from: 1988, to: 2016 },
        { name: 'Emanuele Farneti', from: 2017, to: 2021 }
      ],
      note: 'Under Franca Sozzani, the most experimental Vogue, with Steven Meisel shooting nearly every cover.'
    },
    {
      id: 'elle-france', title: 'Elle', country: 'France', publisher: 'Lagardère, then CMI', founded: 1945, ended: null, color: '#b0122b',
      editors: [{ name: 'Hélène Gordon-Lazareff', from: 1945, to: 1972 }],
      note: 'Launched in Paris just after the Second World War; editions around the world followed.'
    },
    {
      id: 'elle-us', title: 'Elle', country: 'US', publisher: 'Hearst', founded: 1985, ended: null, color: '#c4122f',
      editors: [{ name: 'Robbie Myers', from: 2000, to: 2017 }, { name: 'Nina Garcia', from: 2017, to: null }],
      note: 'The American edition of the French magazine.'
    },
    {
      id: 'marie-claire', title: 'Marie Claire', country: 'France', publisher: 'Groupe Marie Claire', founded: 1937, ended: null, color: '#7a1e48',
      editors: [],
      note: 'A Paris weekly before the war, relaunched as a monthly in 1954.'
    },
    {
      id: 'w', title: 'W', country: 'US', publisher: 'Fairchild, then Condé Nast', founded: 1972, ended: null, color: '#0d0d0d',
      editors: [],
      note: "Started by John Fairchild as a spin-off of Women's Wear Daily. Known for big, oversized pages and art-world crossovers."
    },
    {
      id: 'interview', title: 'Interview', country: 'US', publisher: 'Andy Warhol', founded: 1969, ended: null, color: '#d4102a',
      editors: [],
      note: "Andy Warhol's magazine of celebrities talking to celebrities."
    },
    {
      id: 'the-face', title: 'The Face', country: 'UK', publisher: 'Nick Logan', founded: 1980, ended: null, color: '#c8102e',
      editors: [],
      note: 'The style bible of 1980s and 90s London. Closed in 2004 and relaunched in 2019.'
    },
    {
      id: 'i-d', title: 'i-D', country: 'UK', publisher: 'Terry Jones', founded: 1980, ended: null, color: '#1f1f1f',
      editors: [],
      note: 'Began as a stapled fanzine. Every cover has a wink.'
    },
    {
      id: 'dazed', title: 'Dazed', country: 'UK', publisher: 'Jefferson Hack and Rankin', founded: 1991, ended: null, color: '#222222',
      editors: [],
      note: 'Started as Dazed & Confused, a fold-out poster magazine.'
    },
    {
      id: 'numero', title: 'Numéro', country: 'France', publisher: 'Elisabeth Djian', founded: 1998, ended: null, color: '#151515',
      editors: [],
      note: 'A Paris fashion and art magazine.'
    }
  ],

  issues: [
    { mag: 'harpers-bazaar', date: '1867-11', cover: 'First issue', note: "Launched as Harper's Bazar, a weekly." },
    { mag: 'harpers-bazaar', date: '1965-04', cover: 'Jean Shrimpton', photographer: 'Richard Avedon', note: 'Avedon guest-edited the issue; Shrimpton wears a pink space helmet.' },
    { mag: 'vogue-us', date: '1892-12', cover: 'First issue', note: 'Published December 17, 1892.' },
    { mag: 'vogue-us', date: '1974-08', cover: 'Beverly Johnson', photographer: 'Francesco Scavullo', note: 'The first Black model on the cover of American Vogue.' },
    { mag: 'vogue-us', date: '1988-11', cover: 'Michaela Bercu', photographer: 'Peter Lindbergh', note: "Anna Wintour's first cover: a Christian Lacroix jacket worn with jeans." },
    { mag: 'vogue-us', date: '2007-09', cover: 'Sienna Miller', photographer: 'Mario Testino', note: 'The 840-page issue followed in the documentary The September Issue.' },
    { mag: 'vogue-us', date: '2008-04', cover: 'LeBron James and Gisele Bündchen', photographer: 'Annie Leibovitz', note: 'The first Black man on the cover of American Vogue.' },
    { mag: 'vogue-us', date: '2012-09', cover: 'Lady Gaga', photographer: 'Mario Testino', note: 'At 916 pages, the biggest issue in the magazine\'s history.' },
    { mag: 'vogue-us', date: '2014-04', cover: 'Kim Kardashian and Kanye West', photographer: 'Annie Leibovitz' },
    { mag: 'vogue-us', date: '2018-09', cover: 'Beyoncé', photographer: 'Tyler Mitchell', note: 'The first Vogue cover shot by a Black photographer.' },
    { mag: 'vogue-us', date: '2020-09', cover: 'Artist covers', photographer: 'Kerry James Marshall and Jordan Casteel', note: 'Two painted covers for an issue on the theme of hope.' },
    { mag: 'vogue-us', date: '2020-12', cover: 'Harry Styles', photographer: 'Tyler Mitchell', note: 'The first man to appear alone on the cover, wearing a Gucci gown.' },
    { mag: 'british-vogue', date: '1916-09', cover: 'First issue', note: 'The first Vogue edition outside the US.' },
    { mag: 'british-vogue', date: '2017-12', cover: 'Adwoa Aboah', photographer: 'Steven Meisel', note: "Edward Enninful's first issue as editor." },
    { mag: 'british-vogue', date: '2019-09', cover: 'Forces for Change', photographer: 'Peter Lindbergh', note: 'Guest-edited by Meghan, Duchess of Sussex, with fifteen women on the cover.' },
    { mag: 'vogue-paris', date: '1971-12', cover: 'Salvador Dalí issue', note: 'The December/January issue guest-edited by Dalí.' },
    { mag: 'vogue-italia', date: '2008-07', cover: 'A Black Issue', photographer: 'Steven Meisel', note: 'An issue featuring only Black models, with covers of Naomi Campbell, Liya Kebede, Sessilee Lopez and Jourdan Dunn.' },
    { mag: 'elle-france', date: '1945-11', cover: 'First issue' },
    { mag: 'the-face', date: '1990-07', cover: 'Kate Moss', photographer: 'Corinne Day', note: '"The 3rd Summer of Love": the cover that launched Moss.' }
  ]
};
