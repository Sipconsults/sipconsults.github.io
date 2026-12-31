/* ===================== SIP Organization Desk: content ===================== */
const WA_NUM='2348103059416', EMAIL='sipconsultsgroup@gmail.com';

/* ---------- Organization Health Check: 8 areas x 5 statements ---------- */
const HEALTH=[
 {k:'strategy',n:'Strategy and direction',q:['We have a written vision and mission that staff can explain.','We set yearly goals with clear numbers and owners.','Leaders review progress against goals at least every quarter.','We know our best customers and why they choose us.','We say no to opportunities that do not fit our strategy.'],tools:['profile','lead'],act:'Write your vision, mission and three goals for this year. Review them every quarter.'},
 {k:'structure',n:'Structure and roles',q:['We have an up-to-date organogram.','Every role has a written job description.','Each person knows who they report to and who makes which decision.','No one person is a bottleneck for everything.','Responsibilities for key tasks are clear (who does, who approves).'],tools:['structure','lead'],act:'Draw your org chart and write a job description for every role. Use a RACI chart for key tasks.'},
 {k:'hiring',n:'Hiring and onboarding',q:['We hire against a written job description and scorecard.','We use structured interviews with the same questions for every candidate.','We check references before making offers.','New staff get a written offer letter and contract.','New staff follow an onboarding plan for their first 90 days.'],tools:['hiring','docs'],act:'Adopt a simple hiring process: job description, structured interview, scorecard, reference check, offer letter, 90-day onboarding.'},
 {k:'performance',n:'Performance and culture',q:['Every staff member has clear goals or KPIs.','Managers give feedback at least monthly.','We hold fair, documented appraisals at least yearly.','Good performance is recognised and rewarded.','Poor performance and misconduct are handled quickly and fairly.'],tools:['people','skills'],act:'Set KPIs for every role, hold monthly one-to-ones, and use a fair appraisal form.'},
 {k:'operations',n:'Operations and processes',q:['Our key processes are written as SOPs.','We track a few key numbers every week.','Work rarely stops when one person is absent.','We have regular, focused meetings with clear actions.','We use simple digital tools instead of paper where possible.'],tools:['ops','docs'],act:'Write SOPs for your five most important processes and start a weekly KPI review.'},
 {k:'finance',n:'Finance and controls',q:['We have a monthly budget and compare actual spending to it.','Business and personal money are kept separate.','Two people are involved in approving large payments.','We know our monthly break-even point.','Salaries and statutory deductions are paid on time every month.'],tools:['payroll','compliance'],act:'Prepare a monthly budget, separate accounts, and set a two-person approval rule for payments.'},
 {k:'customers',n:'Customers and growth',q:['We measure customer satisfaction or complaints.','We have a written customer service standard.','We know our monthly sales and where they come from.','We follow up with customers after a sale.','We have a plan for marketing and new customers.'],tools:['ops','skills'],act:'Set a customer service standard, track complaints, and train front-line staff in customer service.'},
 {k:'compliance',n:'Compliance and risk',q:['Our CAC annual returns are up to date.','We deduct and remit PAYE, pension and other statutory contributions.','We have a staff handbook with key policies.','We protect customer and staff personal data.','We keep a simple risk register and a backup plan.'],tools:['compliance','people'],act:'Check your compliance calendar, write a staff handbook and start a risk register.'}
];
const HEALTH_SCALE=['Not at all','Partly','Mostly','Fully'];

/* ---------- Structures ---------- */
const STRUCTURES=[
 ['Functional','Staff are grouped by function: finance, sales, operations, HR. Clear expertise and career paths.','Small and medium firms with one main product or service.','Departments can become silos.'],
 ['Divisional','Separate divisions by product, region or customer, each with its own functions.','Groups with several products, brands or locations.','Duplicated costs across divisions.'],
 ['Matrix','Staff report to a functional manager and a project or product manager.','Project-based firms: engineering, consulting, NGOs with several programmes.','Two bosses can confuse priorities.'],
 ['Flat','Few or no middle managers. Staff report directly to the leader.','Start-ups and very small teams.','Breaks down as the team grows past about 15 people.'],
 ['Team-based','Cross-functional teams own outcomes, such as a customer segment.','Fast-moving service and tech firms.','Needs strong communication and clear goals.'],
 ['Hybrid','A mix, for example functional at the core with project teams on top.','Growing firms that have outgrown one model.','Must be documented clearly or roles blur.']
];
const ROLES=[
 ['Board of directors','Sets direction, appoints and holds the CEO to account, approves major decisions and protects shareholders. Required for limited companies.'],
 ['Managing Director / CEO','Leads the whole organisation, sets strategy with the board, builds the team and is accountable for results.'],
 ['Operations Manager / COO','Runs day-to-day delivery: processes, quality, logistics and productivity.'],
 ['Finance Manager / Accountant','Budgets, bookkeeping, payments, payroll, tax filings and financial reports.'],
 ['HR / Admin Manager','Hiring, onboarding, records, policies, appraisals, discipline and staff welfare.'],
 ['Sales and Marketing','Brings in customers: marketing, sales, partnerships and customer relationships.'],
 ['Customer Service','Answers enquiries, handles complaints and keeps customers happy.'],
 ['Company Secretary','Keeps statutory records, files CAC returns and supports board meetings (required for public companies; good practice for others).']
];
const ENTITY=[['Business Name (sole trader or partnership)','Simplest. The owner is personally liable for debts.'],['Private Limited Company (LTD)','A separate legal person. Shareholders’ liability is limited. Best for growth and investors.'],['Company Limited by Guarantee (LTD/GTE)','For non-profits: NGOs, associations, foundations. No shareholders.'],['Incorporated Trustees','For churches, mosques, clubs and associations registered under Part F of CAMA.']];
const ORG_SAMPLE=[{id:1,t:'Managing Director',n:'',p:0},{id:2,t:'Operations Manager',n:'',p:1},{id:3,t:'Finance Manager',n:'',p:1},{id:4,t:'HR and Admin Manager',n:'',p:1},{id:5,t:'Sales and Marketing Lead',n:'',p:1},{id:6,t:'Operations Officers',n:'',p:2},{id:7,t:'Accounts Officer',n:'',p:3},{id:8,t:'Sales Executives',n:'',p:5},{id:9,t:'Customer Service',n:'',p:5}];

/* ---------- Hiring ---------- */
const HIRE_STEPS=[
 ['Plan the role','Decide why you need the role, what success looks like in 12 months, the budget and the start date.'],
 ['Write the job description','Purpose, responsibilities, KPIs, skills, qualifications and who the role reports to.'],
 ['Build a scorecard','Pick 4 to 6 competencies and weight them. Every candidate is scored against the same scorecard.'],
 ['Advertise widely and fairly','Use your network, LinkedIn, job boards and referrals. Say how to apply and the closing date.'],
 ['Screen','Shortlist against the must-haves. A short phone screen saves interview time.'],
 ['Interview with structure','Same questions for every candidate. Ask for real examples (STAR: Situation, Task, Action, Result).'],
 ['Test the work','A short practical task or case study shows what CVs cannot.'],
 ['Check references','Speak to at least two former managers. Verify certificates for key roles.'],
 ['Make a written offer','Offer letter with salary, start date, probation and conditions. Under Nigeria’s Labour Act, a written statement of terms is due within 3 months of starting.'],
 ['Onboard for 90 days','Welcome, tools, introductions, training and goals for 30, 60 and 90 days.']
];
const QBANK=[
 ['Communication','Tell me about a time you had to explain something complex to someone outside your field. How did you make sure they understood?'],
 ['Communication','Describe a time you had to deliver bad news to a customer or manager.'],
 ['Teamwork','Tell me about a time a team project went wrong. What was your part in fixing it?'],
 ['Teamwork','Describe a colleague you found difficult to work with. What did you do?'],
 ['Problem solving','Walk me through a problem at work you solved that others had given up on.'],
 ['Problem solving','Tell me about a decision you made with incomplete information.'],
 ['Integrity','Tell me about a time you were asked to do something you felt was wrong. What did you do?'],
 ['Integrity','Describe a mistake you made at work and how you handled it.'],
 ['Customer focus','Tell me about the most difficult customer you have served. What happened?'],
 ['Customer focus','How have you turned an unhappy customer into a loyal one?'],
 ['Leadership','Tell me about a time you led people who did not report to you.'],
 ['Leadership','Describe how you handled a team member who was underperforming.'],
 ['Initiative','Tell me about something you improved at work without being asked.'],
 ['Initiative','What have you taught yourself in the last year, and why?'],
 ['Planning','Describe how you managed several deadlines at once.'],
 ['Planning','Tell me about a project you planned from start to finish.'],
 ['Adaptability','Tell me about a big change at work. How did you adjust?'],
 ['Adaptability','Describe a time you had to learn a new tool or process quickly.'],
 ['Sales','Walk me through how you closed your biggest sale.'],
 ['Sales','How do you handle a customer who says your price is too high?'],
 ['Finance','Tell me about a time you found an error or a risk in the numbers.'],
 ['Technical','Show us how you would approach this task (give a short practical case).'],
 ['Motivation','Why this role, and why our organisation?'],
 ['Motivation','Where would you like to be in three years, and how does this role help?']
];
const ONBOARD=[
 ['Before day one',['Send offer letter and contract','Prepare desk, email, tools and access','Assign a buddy','Share the first-week schedule']],
 ['Week one',['Welcome by the leader','Tour and introductions','Staff handbook and key policies','Role, KPIs and first tasks explained','Lunch with the team']],
 ['First 30 days',['Complete core training and SOPs','Weekly one-to-ones with the manager','First small win delivered','30-day check-in and feedback']],
 ['Days 31 to 60',['Owns regular tasks independently','Meets key customers or partners','60-day review against goals']],
 ['Days 61 to 90',['Full responsibilities','Probation review','Confirmation letter or extension','Development plan for the year']]
];

/* ---------- People management ---------- */
const PERF=[
 ['Set clear goals','Give every role 3 to 5 KPIs or quarterly objectives (OKRs) with numbers and dates.'],
 ['Meet monthly one-to-one','Thirty minutes to review progress, remove blockers and give feedback.'],
 ['Give feedback well','Describe the situation, the behaviour and its impact (SBI). Praise in public, correct in private.'],
 ['Appraise fairly','Score against agreed goals and competencies, with evidence. Let staff rate themselves first.'],
 ['Develop people','Agree one or two skills to grow each year, with training, coaching or stretch tasks.'],
 ['Recognise and reward','Recognition costs little: thank-you notes, staff of the month, growth opportunities.']
];
const DISC=[
 ['Informal conversation','For small first issues. Explain the expectation. Note the date privately.'],
 ['Query letter','Ask the employee to explain in writing within a set time, usually 24 to 72 hours.'],
 ['Verbal or first written warning','If the explanation is not satisfactory. State what must change and by when.'],
 ['Final written warning','Repeat or serious issues. State clearly that the next breach may lead to dismissal.'],
 ['Disciplinary hearing','Let the employee hear the case and respond, with a colleague present if your policy allows.'],
 ['Termination or dismissal','Only after a fair process, in writing, with reasons and the correct notice or pay.']
];
const FIRE=[
 'Check the contract, handbook and any collective agreement first: they set notice and procedure.',
 'Be fair: the employee should know the problem and have a chance to respond (fair hearing).',
 'Keep records: queries, replies, warnings, hearing minutes and the decision.',
 'Give written notice or pay in lieu of notice, plus all earned salary and accrued leave pay.',
 'Summary dismissal without notice is only for gross misconduct, such as theft or fraud, and still needs a fair hearing.',
 'For redundancy, Section 20 of the Labour Act requires informing the union, applying “last in, first out” subject to skill and merit, and negotiating redundancy pay.',
 'Hold the conversation privately and respectfully. Retrieve company property and complete a handover.',
 'Issue a letter of service or reference where appropriate. People remember how you let them go.'
];
const NOTICE=[[0.25,'1 day'],[2,'1 week'],[5,'2 weeks'],[999,'1 month']];
const LEAVE=[['Annual leave','At least 6 working days after 12 months of continuous service (Labour Act, s.18). Many employers give 10 to 20 days.'],['Maternity leave','12 weeks under the Labour Act, with at least 50% pay for staff with 6 months’ service. Some states and employers give more.'],['Sick leave','Up to 12 working days a year with full pay on a doctor’s certificate (Labour Act, s.16).'],['Public holidays','Federal Government declared holidays.'],['Compassionate leave','Not set by law. Common practice: 3 to 5 days for bereavement.'],['Study or exam leave','Not set by law. Set in your handbook.']];
const HANDBOOK=['Welcome and company story','Vision, mission and values','Working hours, attendance and lateness','Dress code','Probation and confirmation','Pay, payday, deductions and allowances','Leave policy (annual, sick, maternity, paternity, compassionate)','Code of conduct and ethics','Conflict of interest and gifts','Anti-harassment and equal treatment','Health and safety','Use of company property, phones and internet','Data protection and confidentiality (NDPA 2023)','Social media policy','Performance management and appraisals','Training and development','Grievance procedure','Disciplinary procedure','Exit, notice and handover','Acknowledgement page for staff to sign'];

/* ---------- Operations ---------- */
const OPS=[
 ['Standard Operating Procedures','Write how key work is done, step by step, so quality does not depend on one person. Start with your five most frequent or risky processes.','docs/sop'],
 ['Weekly KPI review','Pick 5 to 7 numbers that show the health of the business. Review them every week in 30 minutes.',''],
 ['Meeting rhythm','Daily 10-minute huddle, weekly team meeting, monthly management review, quarterly strategy review. Every meeting ends with actions, owners and dates.','docs/minutes'],
 ['Budget and cash flow','A monthly budget and a 13-week cash forecast prevent most business crises.','../desk/#budget'],
 ['Customer service standard','Response times, greeting, complaint handling and follow-up, written and trained.',''],
 ['Quality control','Checklists at key steps, a way to log defects and a monthly review of causes.',''],
 ['Inventory and assets','Record stock in and out, count monthly, and keep an asset register with serial numbers.','../desk/#stock'],
 ['Procurement','Get at least three quotes for big purchases, separate the person who orders from the one who pays.',''],
 ['Risk register','List what could go wrong, how likely, how serious, and what you will do. Review quarterly.',''],
 ['Business continuity','Back up data, cross-train staff, keep emergency contacts and a plan for power, fire or theft.',''],
 ['Digital tools','Use free tools: Google Workspace or Microsoft 365, WhatsApp Business, Trello or Notion for tasks, and the SIP Business Desk for invoices, receipts and records.','../desk/']
];
const KPIS={
 'Sales':['Monthly revenue against target','Number of new customers','Conversion rate (leads to sales)','Average order value','Sales per salesperson'],
 'Customer service':['Average response time','Complaints per month','Customer satisfaction score','Issues resolved at first contact','Repeat customer rate'],
 'Finance':['Gross margin','Cash at bank vs 3 months of costs','Debtors days (how fast customers pay)','Budget vs actual spending','Statutory payments on time'],
 'Operations':['On-time delivery rate','Error or defect rate','Cost per unit or per job','Stock accuracy','Equipment downtime'],
 'HR':['Staff turnover rate','Time to hire','Absence rate','Training hours per staff','Appraisals completed on time'],
 'Marketing':['Leads generated','Cost per lead','Website and social engagement','Brand mentions and reviews','Campaign return on spend']
};

/* ---------- Management and strategy ---------- */
const LEAD=[
 ['Delegate well','Delegate outcomes, not tasks. Agree the result, the deadline, the authority and when you will check in.'],
 ['Decide clearly','Say who decides, gather the facts, consider options, decide, then communicate the decision and the reason.'],
 ['Communicate often','Share goals, results and changes regularly. Silence breeds rumours.'],
 ['Build culture on purpose','Culture is what you reward and what you tolerate. Live your values in small daily decisions.'],
 ['Handle conflict early','Listen to both sides privately, focus on facts and interests, agree actions, follow up.'],
 ['Lead change','Explain why, involve people early, start with quick wins, and keep repeating the message (Kotter’s 8 steps).'],
 ['Grow leaders','Identify successors for key roles and give them stretch assignments and coaching.'],
 ['Govern well','Hold regular board or management meetings with minutes. Separate company money from personal money.']
];
const STYLES=[['Directive','Clear instructions. Useful in crises or with new staff.'],['Coaching','Develops people by asking questions. Best for long-term growth.'],['Democratic','Involves the team in decisions. Builds commitment.'],['Delegating','Gives experienced staff full ownership.'],['Servant','Puts the team’s needs first and removes obstacles.'],['Visionary','Inspires with a clear picture of the future.']];

/* ---------- Compliance (Nigeria, 2026) ---------- */
const COMPLY=[
 ['Monthly','PAYE','Deduct from salaries under the Nigeria Tax Act 2025 bands and remit to the State Internal Revenue Service, usually by the 10th of the next month.','State IRS'],
 ['Monthly','Pension','Minimum 18% of monthly emoluments: 10% employer and 8% employee. Remit to each staff’s PFA within 7 working days of paying salaries. Applies to employers with 3 or more staff.','PenCom'],
 ['Monthly','NHF','2.5% of basic salary deducted from staff and remitted to the Federal Mortgage Bank of Nigeria.','FMBN'],
 ['Monthly','NSITF (Employees’ Compensation)','1% of monthly payroll, paid by the employer, to cover workplace injuries.','NSITF'],
 ['Monthly','VAT (if registered)','7.5% on taxable supplies, filed monthly with the Nigeria Revenue Service (NRS).','NRS'],
 ['Yearly','ITF levy','1% of annual payroll for employers with 5 or more staff or ₦50 million turnover, due by 1 April for the previous year.','ITF'],
 ['Yearly','CAC annual returns','Every registered company and business name files annual returns with the Corporate Affairs Commission.','CAC'],
 ['Yearly','Company income tax returns','File with NRS within 6 months of the end of your financial year. Small companies may be exempt from the tax but must still file.','NRS'],
 ['Yearly','Employer PAYE annual return','Annual return of staff income and tax deducted, filed with the State IRS by 31 January.','State IRS'],
 ['Always','Minimum wage','No worker may be paid less than ₦70,000 a month (National Minimum Wage Act 2024). A review is expected from mid-2027.','Ministry of Labour'],
 ['Always','Written terms of employment','Give each worker a written statement of terms within 3 months of starting (Labour Act, s.7).','Labour Act'],
 ['Always','Data protection','Protect personal data of staff and customers under the Nigeria Data Protection Act 2023. Larger data handlers must register with the NDPC.','NDPC']
];
const COMPLY_LINKS=[['Nigeria Revenue Service','https://nrs.gov.ng'],['PenCom','https://www.pencom.gov.ng'],['Corporate Affairs Commission','https://www.cac.gov.ng'],['Industrial Training Fund','https://itf.gov.ng'],['NSITF','https://nsitf.gov.ng'],['Nigeria Data Protection Commission','https://ndpc.gov.ng']];
const PAYE_BANDS=[[800000,0],[2200000,.15],[9000000,.18],[13000000,.21],[25000000,.23],[Infinity,.25]];

/* ---------- Skills ---------- */
const SOFT=[
 ['Communication','Speaking, writing and listening clearly, so work is done right the first time.','Repeated mistakes from misunderstanding, long confusing emails, poor reports.'],
 ['Emotional intelligence','Understanding and managing your own emotions and reading others’.','Outbursts, sulking, tension after feedback.'],
 ['Teamwork and collaboration','Working well with others toward shared goals.','Silos, blame, information hoarding.'],
 ['Customer service excellence','Treating every customer with respect, speed and care.','Complaints, lost customers, poor reviews.'],
 ['Time management and productivity','Planning, prioritising and finishing work on time.','Missed deadlines, lateness, rushed work.'],
 ['Problem solving','Finding root causes and practical solutions.','The same problems keep coming back.'],
 ['Critical thinking','Questioning assumptions and judging evidence.','Decisions based on rumours or habit.'],
 ['Decision making','Choosing well and on time, and owning the outcome.','Everything waits for the boss.'],
 ['Leadership and supervision','Guiding, motivating and developing a team.','Unclear direction, low morale, high turnover.'],
 ['Conflict resolution','Handling disagreement calmly and fairly.','Cliques, quarrels, grievances.'],
 ['Adaptability and resilience','Adjusting to change and bouncing back from setbacks.','Resistance to new tools and processes.'],
 ['Work ethic and professionalism','Reliability, integrity, punctuality and pride in work.','Absenteeism, shortcuts, unethical behaviour.'],
 ['Accountability and ownership','Taking responsibility for results without excuses.','Finger-pointing and “not my job”.'],
 ['Presentation and public speaking','Presenting ideas confidently to groups and clients.','Lost pitches, nervous meetings.'],
 ['Negotiation and persuasion','Reaching agreements that work for both sides.','Poor deals, discounts given away.'],
 ['Creativity and innovation','Generating and testing new ideas.','The business stands still while competitors move.'],
 ['Business etiquette','Professional behaviour in person, by phone, email and WhatsApp.','Awkward client interactions, poor first impressions.'],
 ['Stress management and wellbeing','Staying healthy and effective under pressure.','Burnout, sick days, mistakes under pressure.'],
 ['Digital literacy','Using everyday digital tools well and safely.','Slow work, lost files, scams and data leaks.'],
 ['Cultural intelligence and diversity','Working respectfully across cultures, tribes, faiths and generations.','Tension between groups, offensive remarks.'],
 ['Coaching and mentoring','Helping colleagues learn and grow.','Knowledge stays with one person.'],
 ['Sales mindset','Every staff member helps win and keep customers.','Missed chances to sell or refer.'],
 ['Ethics and integrity','Doing the right thing when no one is watching.','Fraud, theft, conflicts of interest.'],
 ['Strategic thinking','Seeing the bigger picture and planning ahead.','Busy but not moving forward.']
];
const HARD={
 'Finance and accounting':['Bookkeeping','Budgeting','Payroll and statutory deductions','Excel or Google Sheets','Financial reporting'],
 'Sales and marketing':['Prospecting','Digital marketing','Copywriting','CRM use','Negotiation'],
 'Operations':['Process mapping','Quality control','Inventory management','Logistics','Project management'],
 'Human resources':['Recruitment','Labour law basics','Performance management','HR records','Training design'],
 'Administration':['Office management','Records and filing','Minute taking','Scheduling','Procurement basics'],
 'Technology':['Microsoft 365 or Google Workspace','Cybersecurity basics','Data analysis','Website management','AI tools for productivity']
};

/* ---------- Training (SIP Staff Training) ---------- */
const TRAIN=[
 ['Soft Skills Essentials','Communication, teamwork, professionalism, time management and business etiquette for all staff.','Half day or 1 day'],
 ['Customer Service Excellence','Greeting, listening, complaint handling, phone and WhatsApp etiquette, turning complaints into loyalty.','1 day'],
 ['Supervisor and Manager Development','Leading teams, delegation, feedback, one-to-ones, handling performance and conflict.','2 days'],
 ['Emotional Intelligence at Work','Self-awareness, managing emotions, empathy and relationships.','1 day'],
 ['Productivity and Time Mastery','Planning, priorities, focus, meetings and digital tools.','Half day'],
 ['Leadership Pipeline Programme','Developing future leaders through workshops and coaching over 3 to 6 months.','3 to 6 months'],
 ['Culture and Values Workshop','Defining values and behaviours with the whole team, and making them stick.','1 day'],
 ['Onboarding Academy','A repeatable induction programme for new hires, designed with your team.','Designed for you'],
 ['Financial Literacy for Staff','Personal budgeting, saving and avoiding debt, for a calmer, more focused workforce.','Half day'],
 ['Sales Skills for Everyone','How every staff member can help win and keep customers.','1 day']
];
const TFORMAT=[['On-site','At your office, anywhere in Nigeria'],['Virtual','Live online for teams in any country'],['Retreat','Off-site, residential'],['Coaching','One-to-one for managers']];

/* ---------- Toolkit packages (free on this site) ---------- */
const PACKS=[
 {n:'Starter Pack',for:'New businesses hiring their first staff',items:[['Company profile','profile'],['Org chart','structure'],['Job description','docs/jd'],['Offer letter','docs/offer'],['Payroll and PAYE calculator','payroll'],['Compliance calendar','compliance']],how:['Register your business (Business Name or LTD).','Write your company profile and vision.','Draw a simple org chart, even if you play several roles.','Write a job description before you hire.','Issue an offer letter and pay at least the minimum wage.','Set up PAYE and pension once you have staff.']},
 {n:'Hiring Pack',for:'Any organisation recruiting',items:[['Hiring process','hiring'],['Job description','docs/jd'],['Interview question bank','hiring'],['Candidate scorecard','hiring'],['Offer letter','docs/offer'],['Onboarding plan','hiring']],how:['Plan the role and write the job description.','Choose competencies and build a scorecard.','Ask every candidate the same structured questions.','Score, check references, then make a written offer.','Run a 90-day onboarding plan.']},
 {n:'People Management Pack',for:'Managers and HR',items:[['Appraisal form','docs/appraisal'],['Query letter','docs/query'],['Warning letter','docs/warning'],['Termination letter','docs/termination'],['Notice period calculator','people'],['Staff handbook outline','people']],how:['Agree KPIs with every staff member.','Hold monthly one-to-ones and a yearly appraisal.','Use the discipline ladder: query, warning, final warning, hearing.','Terminate fairly, in writing, with correct notice.','Publish a staff handbook and get signatures.']},
 {n:'Operations Pack',for:'Owners and operations managers',items:[['SOP builder','docs/sop'],['KPI library','ops'],['Meeting minutes','docs/minutes'],['Memo','docs/memo'],['Handover note','docs/handover'],['Business Desk tools','../desk/']],how:['List your key processes and write SOPs for the top five.','Choose weekly KPIs for each department.','Set a meeting rhythm and record actions.','Track sales, stock and expenses on the Business Desk.']},
 {n:'Governance and Growth Pack',for:'Founders, boards and leadership teams',items:[['Health check','health'],['Vision and mission','profile'],['RACI chart','lead'],['SWOT analysis','lead'],['Compliance calendar','compliance'],['Board minutes','docs/minutes']],how:['Take the Organization Health Check every quarter.','Agree strategy with a SWOT and three yearly goals.','Clarify who decides with a RACI chart.','Hold regular board meetings with minutes.','Stay compliant: file returns and remit deductions.']},
 {n:'Training and Culture Pack',for:'HR and leaders building great teams',items:[['Skills catalogue','skills'],['Team skills gap check','skills'],['Book staff training','training'],['Values in your profile','profile']],how:['Define your values and the behaviours that show them.','Check your team’s skills gaps.','Plan training for the top three gaps.','Recognise people who live the values.']}
];
