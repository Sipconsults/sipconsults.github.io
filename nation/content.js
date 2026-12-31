/* ===================== SIP Nations Desk: curated content ===================== */
const WA_NUM = '2348103059416';
const EMAIL = 'sipconsultsgroup@gmail.com';

/* Wikipedia titles that differ from the common name */
const WIKI_TITLE = {GEO:'Georgia (country)',IRL:'Republic of Ireland',FSM:'Federated States of Micronesia',PSE:'State of Palestine',COG:'Republic of the Congo',COD:'Democratic Republic of the Congo',MAF:'Collectivity of Saint Martin',VGB:'British Virgin Islands',VIR:'United States Virgin Islands',TLS:'East Timor',CIV:'Ivory Coast',CPV:'Cape Verde',SWZ:'Eswatini',MKD:'North Macedonia',CZE:'Czech Republic',TUR:'Turkey',BHS:'The Bahamas',GMB:'The Gambia',KOR:'South Korea',PRK:'North Korea',VAT:'Vatican City',MMR:'Myanmar',MAC:'Macau',HKG:'Hong Kong',UMI:'United States Minor Outlying Islands',SGS:'South Georgia and the South Sandwich Islands',BES:'Caribbean Netherlands',STP:'São Tomé and Príncipe',CUW:'Curaçao',REU:'Réunion',ALA:'Åland',BLM:'Saint Barthélemy'};

/* ---------- Migration guides: official sources first ---------- */
const MIGRATE = {
 GBR:{lead:'One of the most popular destinations for Nigerians and Africans, with a points-based system that changed a lot in 2025 and 2026.',
  routes:[['Student visa','Study at a licensed university. Most taught master’s students can no longer bring family members.'],['Graduate visa','Stay and work after a UK degree without a sponsor. From 1 January 2027 most new Graduate visas last 18 months instead of 2 years. PhD graduates still get 3 years.'],['Skilled Worker visa','Needs a job offer from a licensed sponsor. Most roles now need degree-level skill and a general salary of at least £41,700 (or the going rate), and English at B2 level from January 2026.'],['Health and Care Worker visa','For doctors, nurses and other health professionals with a job offer from an approved employer.'],['High Potential Individual','For recent graduates of eligible top universities. No job offer needed.'],['Family visas','For spouses, partners and children of British citizens and settled people. Income rules apply.']],
  pr:'Settlement (ILR) has usually come after 5 years. From 27 January 2027 the first phase of “earned settlement” starts, and many Skilled Worker holders will need 10 years.',
  links:[['Visas and immigration (GOV.UK)','https://www.gov.uk/browse/visas-immigration'],['Check if you need a UK visa','https://www.gov.uk/check-uk-visa'],['Find a licensed sponsor','https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers']]},
 CAN:{lead:'Often called the friendliest route to permanent residence, but Canada cut its targets and capped study permits from 2024.',
  routes:[['Express Entry','Canada’s main points system for skilled workers (CRS score). In 2026 Canada runs category draws for groups such as health, trades, French speakers, doctors and researchers. Scoring changed on 3 November 2026.'],['Provincial Nominee Programs (PNP)','Provinces pick people for their own needs. A nomination adds a big boost to Express Entry.'],['Study permit','Capped since 2024. From 1 January 2026 master’s and PhD students are exempt from the provincial attestation letter requirement.'],['Work permits','Employer-specific permits usually need an LMIA. Some are exempt under trade agreements.'],['Family sponsorship','Spouses and children can be sponsored. New Parents and Grandparents intake was paused in 2026.']],
  pr:'Express Entry and PNP lead straight to permanent residence. Citizenship can follow after 3 years of physical presence in 5.',
  links:[['Immigration, Refugees and Citizenship Canada','https://www.canada.ca/en/immigration-refugees-citizenship.html'],['Express Entry','https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry.html'],['Check processing times','https://www.canada.ca/en/immigration-refugees-citizenship/services/application/check-processing-times.html']]},
 USA:{lead:'The largest economy on earth, with a complex system. Rules for some nationalities, including Nigeria, changed in 2025 and 2026.',
  routes:[['Student (F-1) and exchange (J-1)','Study at a SEVP-certified school. Practical training (OPT) may follow.'],['Work (H-1B and others)','Employer sponsorship and an annual lottery for H-1B. Other categories exist for intra-company transfers and exceptional ability.'],['Employment green cards (EB)','Permanent residence through an employer or for people with extraordinary ability.'],['Family green cards','For close relatives of US citizens and permanent residents.'],['Diversity Visa lottery','Not every country is eligible each year. Check the official list before you apply.']],
  pr:'Important for Nigerians: since 1 January 2026, under Presidential Proclamation 10998, the US partially suspended issuing immigrant visas and some visitor, student and exchange visas to Nigerian nationals. Visas issued before that date were not revoked. Always check the US Embassy in Nigeria for the current position.',
  links:[['US visas (travel.state.gov)','https://travel.state.gov/content/travel/en/us-visas.html'],['USCIS','https://www.uscis.gov'],['US Embassy and Consulate in Nigeria','https://ng.usembassy.gov']]},
 AUS:{lead:'High wages and a long-running skilled migration program, with fees that rose sharply in 2026.',
  routes:[['Student visa (subclass 500)','Since 1 July 2026 the base fee is A$2,500, with a Genuine Student test.'],['Temporary Graduate (subclass 485)','Post-study work. The fee rose to A$5,750 from 1 July 2026.'],['Skills in Demand (subclass 482)','Replaced the old TSS visa in December 2024. Employer sponsored, with Core Skills, Specialist Skills and Essential Skills streams. The core income threshold rose to A$79,423 from 1 July 2026.'],['Skilled Independent (189) and Nominated (190)','Points-tested permanent visas by invitation.'],['Employer Nomination Scheme (186)','Permanent residence through an employer.']],
  pr:'Permanent residence through 189, 190, 186 and other routes. Citizenship usually after 4 years of residence, including 1 year as a permanent resident.',
  links:[['Department of Home Affairs: visas','https://immi.homeaffairs.gov.au'],['Skilled occupation lists','https://immi.homeaffairs.gov.au/visas/working-in-australia/skill-occupation-list'],['Study Australia','https://www.studyaustralia.gov.au']]},
 DEU:{lead:'Europe’s largest economy, actively recruiting skilled workers. Free or low-cost public universities.',
  routes:[['Opportunity Card (Chancenkarte)','Launched in June 2024. Lets qualified non-EU professionals come for up to a year to look for work, with part-time work allowed. Points for qualifications, language, experience, age and links to Germany.'],['EU Blue Card','For graduates with a qualifying job offer and salary.'],['Skilled worker visa','For people with recognised vocational or academic qualifications and a job offer.'],['Student visa','Needs admission and proof of funds, usually in a blocked account.'],['Vocational training (Ausbildung)','Paid training in a skilled trade, with a path to work afterwards.']],
  pr:'Settlement permits can come within a few years for skilled workers and Blue Card holders, faster with good German.',
  links:[['Make it in Germany (official portal)','https://www.make-it-in-germany.com/en/'],['Opportunity Card self-check','https://www.make-it-in-germany.com/en/visa-residence/opportunity-card/self-check'],['German Federal Foreign Office: visas','https://www.auswaertiges-amt.de/en/visa-service']]},
 IRL:{lead:'English speaking, EU member, a hub for tech, pharma and finance.',
  routes:[['Critical Skills Employment Permit','For listed high-demand jobs. A path to long-term residence.'],['General Employment Permit','For other eligible jobs with a qualifying salary.'],['Study','Non-EU students register with immigration after arrival.'],['Graduate Programme (Stamp 1G)','Time to look for work after an Irish degree.']],
  pr:'Critical Skills holders can move to Stamp 4 permission after 2 years, then work toward long-term residence and citizenship.',
  links:[['Irish Immigration Service','https://www.irishimmigration.ie'],['Employment permits (DETE)','https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/']]},
 NZL:{lead:'A calm, English-speaking country with clear skilled routes.',
  routes:[['Accredited Employer Work Visa','A job with an accredited employer.'],['Skilled Migrant Category','Points-based residence for skilled workers.'],['Student visa','Study with an approved provider. Post-study work may follow.'],['Green List','Fast or direct residence for listed roles.']],
  pr:'Residence through the Skilled Migrant Category or the Green List.',
  links:[['Immigration New Zealand','https://www.immigration.govt.nz']]},
 NLD:{lead:'An English-friendly economy with a well-known highly skilled migrant scheme.',
  routes:[['Highly skilled migrant (kennismigrant)','A job with a recognised sponsor at a set salary.'],['EU Blue Card','For qualifying graduates.'],['Orientation year (zoekjaar)','For recent graduates of Dutch or top world universities to look for work.'],['Study','Through a recognised institution.']],
  pr:'Permanent residence usually after 5 years.',
  links:[['IND (Immigration and Naturalisation Service)','https://ind.nl/en']]},
 FRA:{lead:'A major economy with links to French-speaking Africa.',
  routes:[['Talent Passport','For skilled employees, founders, researchers and investors.'],['Student visa','Through Campus France for many countries.'],['Work visa','A job offer and a work authorisation from the employer.']],
  pr:'Multi-year cards lead to a 10-year resident card.',
  links:[['France-Visas (official)','https://france-visas.gouv.fr/en/'],['Campus France','https://www.campusfrance.org/en']]},
 PRT:{lead:'A popular gateway to Europe with job seeker and remote work visas.',
  routes:[['Job seeker visa','Enter to look for work.'],['D7 passive income visa','For people with steady income such as pensions or rent.'],['D8 digital nomad visa','For remote workers earning above a set level.'],['Study and work visas','Through schools and employers.']],
  pr:'Residence permits renew, with permanent residence and citizenship paths after several years.',
  links:[['Portuguese visa portal','https://vistos.mne.gov.pt/en/'],['AIMA (migration agency)','https://aima.gov.pt']]},
 ARE:{lead:'Tax-free salaries and a fast-moving job market. Residence is tied to work, business or investment.',
  routes:[['Employment visa','Sponsored by your employer.'],['Golden Visa','Long-term residence for investors, entrepreneurs, top talent and outstanding students.'],['Green Visa','Self-sponsored residence for skilled workers and freelancers who qualify.']],
  pr:'There is no standard path to citizenship. Long-term residence comes through the Golden Visa.',
  links:[['ICP: Federal Authority for Identity and Citizenship','https://icp.gov.ae'],['UAE government portal','https://u.ae/en/information-and-services/visa-and-emirates-id']]},
 SAU:{lead:'Large projects under Vision 2030 are drawing skilled workers.',
  routes:[['Work visa','Through an employer.'],['Premium Residency','For investors, talent and others who qualify.']],
  pr:'Residence is mainly tied to employment.',
  links:[['Saudi visa platform','https://visa.mofa.gov.sa']]},
 JPN:{lead:'An ageing country opening doors to foreign workers.',
  routes:[['Specified Skilled Worker','For listed sectors after skills and Japanese tests.'],['Engineer, Specialist in Humanities and International Services','For graduates with a job offer.'],['Highly Skilled Professional','Points-based, with faster permanent residence.'],['Student','Japanese language schools and universities.']],
  pr:'Permanent residence after years of residence, faster for highly skilled professionals.',
  links:[['Immigration Services Agency of Japan','https://www.isa.go.jp/en/'],['Ministry of Foreign Affairs: visas','https://www.mofa.go.jp/j_info/visit/visa/index.html']]},
 KOR:{lead:'A tech powerhouse with growing scholarships for international students.',
  routes:[['D-2 Student','University study. Many scholarships, such as GKS.'],['E-7 Professional','For specific skilled jobs with an employer.'],['Points-based residence (F-2)','For long-term skilled residents.']],
  pr:'Long-term residence through points and work history.',
  links:[['Korea Visa Portal','https://www.visa.go.kr'],['HiKorea','https://www.hikorea.go.kr']]},
 ZAF:{lead:'Africa’s most industrialised economy.',
  routes:[['Critical Skills Work Visa','For occupations on the critical skills list.'],['General Work Visa','With an employer.'],['Study visa','With admission to a recognised institution.']],
  pr:'Permanent residence after years on a work visa, or directly for some critical skills.',
  links:[['Department of Home Affairs','https://www.dha.gov.za']]},
 GHA:{lead:'A close, stable neighbour. ECOWAS citizens can visit without a visa.',
  routes:[['ECOWAS free movement','Citizens of ECOWAS states can enter without a visa for up to 90 days.'],['Residence and work permits','For longer stays and jobs.'],['Right of Abode','For people of African descent in the diaspora who qualify.']],
  pr:'Residence permits, and citizenship after long residence.',
  links:[['Ghana Immigration Service','https://gis.gov.gh']]},
 RWA:{lead:'Known for order and ease of doing business.',
  routes:[['Entry','Rwanda has opened visa rules for many travellers, including fellow Africans. Check the official portal for your passport.'],['Work and investor permits','For employment and business.']],
  pr:'Residence permits based on work or investment.',
  links:[['Directorate General of Immigration and Emigration','https://www.migration.gov.rw']]},
 SWE:{lead:'A high-trust welfare state with strong tech and engineering.',
  routes:[['Work permit','A job offer at a set minimum salary.'],['Study','Tuition applies to non-EU students. Scholarships exist.']],
  pr:'Permanent residence after years of work permits.',
  links:[['Swedish Migration Agency','https://www.migrationsverket.se/English']]},
 FIN:{lead:'Ranked among the world’s happiest countries, and recruiting specialists.',
  routes:[['Specialist and work permits','With a job offer.'],['Study','With admission. Tuition for many non-EU students, with scholarships.']],
  pr:'Permanent residence after continuous residence.',
  links:[['Finnish Immigration Service (Migri)','https://migri.fi/en/home']]}
};

/* ---------- How to become a nation ---------- */
const CRITERIA = [
 ['A permanent population','People who live there for good, not just visitors. There is no minimum number: Tuvalu has about 10,000 people and is a full UN member.'],
 ['A defined territory','Land you control. Borders can still be disputed. Many recognised states have border quarrels with neighbours.'],
 ['A government','An authority that actually runs the territory: keeps order, collects taxes, provides services and makes laws.'],
 ['Capacity to enter into relations with other states','The ability to sign treaties, send ambassadors and join international bodies, which in practice means independence from any other state.']
];
const UN_STEPS = [
 ['Apply','The state sends an application to the UN Secretary-General, with a letter formally accepting the obligations of the UN Charter.'],
 ['Security Council','The Council considers it. A recommendation needs at least 9 of 15 votes in favour, and none of the five permanent members (China, France, Russia, the UK, the US) may vote against.'],
 ['General Assembly','If the Council recommends it, the Assembly votes. Admission needs a two-thirds majority.'],
 ['Membership begins','Membership takes effect on the date the Assembly adopts the resolution.']
];
const PATHS = [
 ['Decolonisation','Most of today’s countries began this way. Nigeria became independent from Britain on 1 October 1960, and 17 African countries became independent that same year.','NGA'],
 ['Agreed referendum','A region votes and the parent state accepts the result. South Sudan voted in 2011, became independent on 9 July 2011 and is the newest UN member. Montenegro left its union with Serbia in 2006. Timor-Leste became independent in 2002.','SSD'],
 ['Peaceful separation','Czechoslovakia split into the Czech Republic and Slovakia on 1 January 1993, the “Velvet Divorce”, with no war.','SVK'],
 ['Dissolution','When a union breaks up. The Soviet Union dissolved in 1991 into 15 states. Yugoslavia broke apart in the 1990s.','UKR'],
 ['Unification','Two states merge into one. East and West Germany reunited on 3 October 1990, and North and South Yemen also united in 1990.','DEU'],
 ['Unilateral declaration','A region declares independence without the parent state’s consent. Kosovo declared independence from Serbia in 2008 and is recognised by many countries but not all, and it is not a UN member.','UNK']
];
const CASES = [
 {n:'Bougainville',t:'The 2026 test case',d:'In 2019, 97.7% of Bougainvilleans voted for independence from Papua New Guinea. The referendum needed ratification by PNG’s parliament with a three-quarters majority. On 2 December 2026, MPs voted 81 against and 25 in favour. PNG’s Prime Minister proposed a 15-year period of self-government, after which parliament would vote again. The lesson: a referendum alone does not create a state if the parent state’s law gives its parliament the final say.'},
 {n:'Kosovo',t:'Recognised by many, not all',d:'Declared independence in 2008. Many countries recognise it, but Serbia and several others do not, and a Security Council veto keeps it out of the UN.'},
 {n:'Taiwan',t:'A state in practice',d:'It has its own government, army, currency and elections, but most countries do not formally recognise it and it is not a UN member.'},
 {n:'Palestine',t:'Observer state',d:'Recognised by most UN member states and a non-member observer state at the UN since 2012, but not a full member.'},
 {n:'Somaliland',t:'Self-governing since 1991',d:'Has run its own affairs, elections and currency since 1991, with very little international recognition.'},
 {n:'Sealand',t:'Why a micronation is not a nation',d:'A former sea fort off England that claims to be a country. It has no real population, no recognition and no capacity for relations, so it fails the test.'}
];
const NEWEST = [['South Sudan','SSD','2011'],['Montenegro','MNE','2006'],['Serbia','SRB','2006'],['Timor-Leste','TLS','2002'],['Palau','PLW','1994'],['Eritrea','ERI','1993'],['Czechia','CZE','1993'],['Slovakia','SVK','1993'],['Bosnia and Herzegovina','BIH','1992'],['Croatia','HRV','1991'],['Slovenia','SVN','1991'],['Ukraine','UKR','1991'],['Namibia','NAM','1990']];
const GREAT = [
 ['Strong institutions','Courts, police and agencies that serve everyone equally and outlast any one leader.'],
 ['Education and skills','People who can read, reason, build and solve problems are a nation’s main asset.'],
 ['Rule of law and trust','Contracts kept, property protected and corruption punished, so people invest and plan.'],
 ['Infrastructure','Power, roads, water, internet and ports that let businesses grow.'],
 ['Open, competitive economy','Many businesses, fair competition, exports and a stable currency.'],
 ['Health','People who live long, healthy lives work and learn better.'],
 ['Unity and identity','A shared story strong enough to hold different peoples together through hard times.'],
 ['Leadership that plans for 2050','Leaders who think in decades, not election cycles, and train the next generation.']
];

/* ---------- Advisory programmes (SIP Nations Advisory) ---------- */
const ADVISORY = [
 ['Parliamentary and Legislative Leadership','For senators, members of national assemblies and State Houses of Assembly: the role of a legislator, oversight and budget scrutiny, motions and bills, committee work, constituency engagement, ethics, and speaking with power.','For legislators'],
 ['Clerks and Legislative Staff','Research, briefing notes, minutes, Hansard-style reporting, committee support and the digital tools that make a legislature run.','For staff'],
 ['Executive Leadership for Ministries and Agencies','Strategy, delivery units, performance targets, managing people and public communication for commissioners, permanent secretaries and directors.','For executives'],
 ['Local Government Leadership','Chairmen, councillors and supervisors: service delivery, revenue, community engagement and transparent reporting.','For local government'],
 ['Public Finance Literacy','Budgets, debt, revenue, procurement basics and reading the numbers, so leaders ask the right questions.','For all leaders'],
 ['Vision 2050 Strategy Retreats','Facilitated retreats for governments, caucuses and parties to write a long-term national or state vision with measurable goals.','For governments'],
 ['Youth and Civic Leadership Programmes','Large-scale leadership, civic education and life-skills programmes for young people across a state or nation.','For programmes'],
 ['Research and Policy Briefs','Surveys, data analysis and clear policy briefs from SIP Data and Research, to support decisions with evidence.','For decision makers']
];
const FORMATS = [['Briefing','Half-day or one-day session'],['Retreat','Two to three days, residential'],['Programme','Three to twelve months, in cohorts'],['Keynote','Speaking at your summit or induction'],['Virtual','Live online for any country']];
const LEVELS = ['National Parliament or Senate','House of Representatives or National Assembly','State House of Assembly','Ministry, Department or Agency','Local Government Council','Office of a Governor or President','Political party or caucus','International or development organisation','Other'];

/* ---------- Glossary for learners ---------- */
const GLOSSARY = [
 ['Nation','A people who share a sense of identity: history, culture, language or destiny.'],
 ['State','A political unit with territory, population, government and sovereignty. Often used to mean “country”.'],
 ['Sovereignty','Supreme authority over a territory, with no higher power above it.'],
 ['Republic','A state with an elected or appointed head of state rather than a monarch.'],
 ['Constitutional monarchy','A king or queen is head of state, but elected leaders govern under a constitution.'],
 ['Federation','Power is shared between a central government and states or regions, as in Nigeria, the US and India.'],
 ['Unitary state','Power is held mainly by the central government, as in Ghana, France and Japan.'],
 ['Head of state','The symbolic top of the state, such as a president or monarch.'],
 ['Head of government','The leader who runs the government day to day, such as a prime minister. In Nigeria and the US, the president is both.'],
 ['GDP','Gross Domestic Product: the value of everything produced in a country in a year.'],
 ['GDP per capita','GDP divided by population: a rough measure of average income.'],
 ['Median age','Half the people are younger than this age and half are older.'],
 ['Fertility rate','The average number of children per woman. About 2.1 keeps a population stable over time.'],
 ['Net migration','People arriving minus people leaving in a year.'],
 ['Recognition','When one state formally accepts another as a state.'],
 ['Referendum','A direct vote by citizens on one question.'],
 ['Diaspora','People living outside their country of origin who keep ties to it.']
];
