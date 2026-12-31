/* ===================== SIP Leaders Desk: content ===================== */
const WA_NUM='2348103059416', EMAIL='sipconsultsgroup@gmail.com';

/* ---------- The Absence Test (hero) ---------- */
const ABSENCE=[
 ['Can your team say, in their own words, the one result that matters most this quarter?','intent','absent'],
 ['Could someone else make the next important decision without calling you?','decide','absent'],
 ['Is the way your work is done written down, not kept in your head?','system','absent'],
 ['Is there a named person who stands in for you when you are away?','deputy','succession'],
 ['Do people bring you bad news early, before it becomes a crisis?','safety','people'],
 ['In the last year, were you away for a full week without things breaking?','proof','absent']
];
const ABS_RESULT=[
 ['3 days','Your leadership is a single point of failure. Everything waits for you, so nothing grows bigger than you.'],
 ['1 week','People are loyal but not yet free. They wait for you before they act.'],
 ['2 weeks','A good base. A few decisions and routines still live only in your head.'],
 ['1 month','Strong. Your team understands the mission and can carry it for a season.'],
 ['3 months','Very strong. You have built people and systems that work without you.'],
 ['6 months and more','Rare. You are leading through others, which is what the best leaders do.'],
 ['Beyond you','Legacy level. What you built would outlive your role. Now teach others to do the same.']
];

/* ---------- SIP Leadership Index: 6 dimensions x 5 statements ---------- */
const DIMS=[
 {k:'char',n:'Character',s:'Integrity, honesty and selflessness',src:'Seven Principles of Public Life; ISO 37000 governance principles',arch:'The Trusted',tip:'Keep one promise in public this week that costs you something, and say no to one thing that benefits only you.'},
 {k:'vision',n:'Vision',s:'Direction people can see and believe',src:'Kouzes and Posner: Inspire a Shared Vision',arch:'The Visionary',tip:'Write your vision in 25 words. Ask three people to repeat it back. Rewrite it until they can.'},
 {k:'people',n:'People',s:'Growing, coaching and caring for others',src:'Google Project Oxygen; Gallup; Edmondson on psychological safety',arch:'The Builder of People',tip:'Hold a 30-minute one-to-one with every direct report this month and ask: what is one thing I do that makes your work harder?'},
 {k:'exec',n:'Execution',s:'Decisions, priorities and follow-through',src:'Project Oxygen: results-oriented, strong decision maker',arch:'The Finisher',tip:'Pick three priorities for the next 30 days. Say no to everything that does not serve them, and review progress every Friday.'},
 {k:'change',n:'Change',s:'Leading through uncertainty and change',src:'Heifetz adaptive leadership; Cynefin; Kotter',arch:'The Navigator',tip:'Name one problem you keep treating with quick fixes. Ask: is this technical or adaptive? Then involve the people who must change.'},
 {k:'legacy',n:'Legacy',s:'Succession, delegation and leaving systems behind',src:'Leadership Pipeline; mission command; succession research',arch:'The Multiplier',tip:'Name your stand-in. Hand them one real decision area this month at delegation level 5 or higher.'}
];
const ITEMS=[
 ['char','Keeps promises, even small ones.'],['char','Tells the truth when it is uncomfortable or costly.'],['char','Puts the mission and the people served above personal gain.'],['char','Makes choices on merit, without favouritism.'],['char','Accepts responsibility for mistakes publicly.'],
 ['vision','Can explain where we are going in one or two clear sentences.'],['vision','Connects daily work to a bigger purpose.'],['vision','Talks about the future and the trends that will affect us.'],['vision','Gets people excited about what we can become.'],['vision','Shows how each person’s goals fit the shared vision.'],
 ['people','Holds regular one-to-one conversations with each team member.'],['people','Gives specific, timely feedback, both praise and correction.'],['people','Makes it safe to speak up, ask questions and admit mistakes.'],['people','Cares about people’s wellbeing and career growth.'],['people','Recognises and celebrates other people’s contributions.'],
 ['exec','Sets clear priorities and says no to distractions.'],['exec','Makes decisions on time, and explains the reasons behind them.'],['exec','Follows up until work is finished.'],['exec','Uses numbers and evidence, not only opinion.'],['exec','Holds people, including self, accountable for results.'],
 ['change','Stays calm and clear when things are uncertain.'],['change','Changes course when the evidence changes.'],['change','Experiments, learns and adapts quickly.'],['change','Helps people through the loss that change brings.'],['change','Sees patterns from the balcony, not only the dance floor.'],
 ['legacy','Delegates real decisions, not only tasks.'],['legacy','Is actively preparing at least one successor.'],['legacy','Has written down how key work is done.'],['legacy','Develops leaders, not followers.'],['legacy','Would leave things better if they stepped away tomorrow.']
];

/* ---------- Tracks ---------- */
const NOLAN=[
 ['Selflessness','Act solely in the public interest.'],
 ['Integrity','Avoid any obligation to people or organisations that might try to influence you improperly. Declare and resolve interests and relationships.'],
 ['Objectivity','Act and decide impartially, fairly and on merit, using the best evidence and without discrimination or bias.'],
 ['Accountability','Answer to the public for your decisions and actions, and submit to the scrutiny that your office requires.'],
 ['Openness','Act and take decisions in an open and transparent manner. Withhold information only for clear and lawful reasons.'],
 ['Honesty','Be truthful.'],
 ['Leadership','Show these principles in your own behaviour, treat others with respect, and challenge poor behaviour wherever it occurs.']
];
const ISO37000=[
 ['Purpose','The primary principle: a clear reason to exist, which sets everything else.'],
 ['Value generation','Create value for the organisation and its stakeholders, in line with the purpose.'],
 ['Strategy','Direct a strategy that delivers the purpose and creates value over time.'],
 ['Oversight','Oversee performance so the organisation behaves as intended.'],
 ['Accountability','Be answerable for decisions, and hold management accountable.'],
 ['Stakeholder engagement','Engage those affected by what the organisation does.'],
 ['Leadership','Lead ethically and effectively, and set the tone from the top.'],
 ['Data and decisions','Treat data as a valuable resource for decisions.'],
 ['Risk governance','Consider the effect of uncertainty on purpose and outcomes.'],
 ['Social responsibility','Decide in ways that are transparent and consider the wider society and environment.'],
 ['Viability and performance over time','Remain viable over time without compromising current and future generations.']
];
const SEVENC=[
 ['Individual','Consciousness of self','Know your values, strengths and weaknesses, and how you come across.'],
 ['Individual','Congruence','Act in line with your values. What you say and do match.'],
 ['Individual','Commitment','Give the energy and time that drive the group forward.'],
 ['Group','Collaboration','Work with others, multiplying effort through shared responsibility.'],
 ['Group','Common purpose','Work with shared aims and values, agreed together.'],
 ['Group','Controversy with civility','Disagree respectfully. Different views lead to better answers.'],
 ['Community','Citizenship','Serve the wider community. Leadership is change for the common good.']
];
const PASSAGES=[
 {n:'Leading yourself',who:'Individual contributor, student, new professional',skills:'Technical excellence, reliability, learning fast, relationships',time:'Doing your own work well and on time',values:'Getting results through your own effort; high standards',stop:'Waiting to be told what to do',start:'Owning a result end to end and helping a teammate'},
 {n:'Managing self to managing others',who:'First-time supervisor, team lead, class rep, unit head',skills:'Planning work, delegating, coaching, giving feedback, selecting people',time:'Regular one-to-ones and time to help others perform',values:'Getting results through others; the success of your people is your success',stop:'Doing the work yourself because it is faster',start:'Weekly one-to-ones and clear expectations for each person'},
 {n:'Managing others to managing managers',who:'Head of department, branch manager, SUG executive',skills:'Choosing and developing team leads, measuring their work, cross-team coordination',time:'Coaching managers, not doing their jobs',values:'Valuing management work and the people who do it',stop:'Bypassing your managers to talk to their teams about their work',start:'Judging your managers by how well they develop their own people'},
 {n:'Managing managers to running a function',who:'Director of a function, commissioner, permanent secretary',skills:'Functional strategy, competing well for resources, listening to other functions',time:'Long-term thinking and working with peer heads',values:'Running the function for the good of the whole organisation',stop:'Defending your function at all costs',start:'A two to three year plan for your function, shared with peers'},
 {n:'Running a function to running a business',who:'General manager, MD of a unit, local government chairman',skills:'Profit and loss, balancing short and long term, valuing every function',time:'Reflection and analysis, not only action',values:'Thinking about the whole; accepting that you cannot do everything',stop:'Favouring the function you grew up in',start:'A monthly review of every part of the business, not just your favourite'},
 {n:'Running a business to running a group',who:'Group MD, governor, cabinet minister, CEO of several units',skills:'Allocating capital and people across units, developing business leaders, portfolio strategy',time:'Choosing and coaching the people who run each unit',values:'The success of other leaders',stop:'Running a unit yourself',start:'Reviewing the portfolio: where to invest, fix, grow or exit'},
 {n:'Running a group to leading the enterprise',who:'Chief executive, president, chairman, founder of a group',skills:'Vision, culture, external relationships, succession, governance',time:'Setting direction, shaping culture and working with the board and stakeholders',values:'The long-term health of the whole; legacy',stop:'Making every decision',start:'A written succession plan reviewed every quarter'}
];
const TRACKS={
 political:{n:'Political and public leaders',c:'#0E9F6E',h:'Power is <em>entrusted</em>, never owned.',lead:'For legislators, councillors, ministers, governors, local government leaders, political aides and anyone holding public office. Public office is a trust held on behalf of citizens.',
  why:['Trust in national government leaders fell more than any other group in the 2026 Edelman Trust Barometer, a net loss of 16 points over five years.','Across Africa, the 2024 Ibrahim Index of African Governance found that overall governance was worse in 2023 than in 2014 in 21 countries, home to just under half of the continent’s people.','Leaders who rebuild trust will stand out. The standards below are how citizens around the world judge public leaders.'],
  std:'Seven Principles of Public Life; Commonwealth (Latimer House) Principles on the Three Branches of Government',
  comps:[['Integrity in office','Declare interests, refuse improper influence and keep public and private money apart.'],['Representation','Listen to constituents systematically, not only at election time.'],['Lawmaking','Understand how a bill becomes law, and read before you vote.'],['Oversight','Question how public money is spent. Oversight is a duty, not an attack.'],['Coalition building','Work across parties and interests to get things done.'],['Public communication','Explain decisions clearly, and report back regularly.']],
  pitfalls:['Treating office as a reward rather than a responsibility','Promising what the budget cannot deliver','Surrounding yourself with people who only agree','Ignoring the separation of powers','Disappearing between elections'],
  path:[['Weeks 1 to 2','Learn the office: the constitution, standing orders, your powers and limits, and the budget calendar.'],['Weeks 3 to 4','Listen: hold open meetings across your constituency and record the top five needs.'],['Weeks 5 to 6','Build your team: a small office with clear roles, a code of conduct and a declaration of interests.'],['Weeks 7 to 8','Choose three priorities you can deliver in your first year and publish them.'],['Weeks 9 to 10','Work the system: committees, motions, bills, budget lines and partnerships.'],['Weeks 11 to 12','Report back publicly: what you did, what you learned and what is next. Then repeat every quarter.']],
  audit:'nolan',links:[['Nations Desk: every nation on earth','../nation/'],['Nations Advisory: train your parliament','../nation/#advisory'],['Leading in uncertainty','#uncertainty'],['Speak like a leader','#speak']]},
 business:{n:'Business and organisation leaders',c:'#0E9F6E',h:'Build a company that <em>outlives</em> you.',lead:'For founders, CEOs, managing directors, board members and managers at every level. The job is to set direction, build people and leave systems that work without you.',
  why:['Global employee engagement fell to 20% in 2025, its lowest level since 2020, and Gallup estimates low engagement cost the world economy about $10 trillion, or 9% of global GDP.','Managers account for at least 70% of the variance in team engagement. The quality of your managers decides the quality of your company.','Only 17% of boards review their succession plans every quarter, according to Korn Ferry’s 2026 survey. Most organisations are one resignation away from a crisis.'],
  std:'ISO 37000:2021 Governance of organizations; The Leadership Pipeline (Charan, Drotter, Noel)',
  comps:[['Purpose and strategy','A clear reason to exist and a plan that delivers it.'],['Building managers','Hire, train and promote managers for their ability to grow people.'],['Governance','A board or advisers who challenge you, with clear accountability.'],['Financial discipline','Cash flow, margins and honest numbers every month.'],['Culture','Values that show in decisions, not only on the wall.'],['Succession','At least one ready-now successor for every key role.']],
  pitfalls:['The founder who must approve everything','Promoting the best technician to manager without training','No board, or a board that only agrees','Growing sales while losing cash','No written systems, so quality depends on one person'],
  path:[['Weeks 1 to 2','Take the SIP Leadership Index and ask three colleagues to rate you as well.'],['Weeks 3 to 4','Write or refresh your purpose, vision and three-year strategy on one page.'],['Weeks 5 to 6','Map the pipeline: which passage is each manager in, and what support do they need?'],['Weeks 7 to 8','Set up governance: an advisory board, monthly management accounts and a risk register.'],['Weeks 9 to 10','Build the delegation board and give real decisions away.'],['Weeks 11 to 12','Name successors and write the handover dossier for your own role.']],
  audit:'iso',links:[['Organization Desk: structure, hiring, HR letters','../organizations/'],['Business Desk: invoices, receipts, records','../desk/'],['Reposition your organisation','#reposition'],['Transfer leadership','#succession']]},
 student:{n:'Student leaders',c:'#0E9F6E',h:'Lead now. Don’t wait for a <em>title</em>.',lead:'For class representatives, student union and departmental executives, club and society presidents, fellowship leaders and any student who wants to make a difference. Leadership is a process, not a position.',
  why:['The world’s employers rank leadership and social influence among the top three core skills for workers, after analytical thinking and resilience, in the World Economic Forum’s Future of Jobs Report 2025.','Student leadership is where you practise it safely: running meetings, handling money, resolving conflict and serving people.','Universities around the world use the Social Change Model below to develop student leaders. It works for every student, with or without a title.'],
  std:'Social Change Model of Leadership Development (Higher Education Research Institute, UCLA)',
  comps:[['Self-awareness','Know your values and how others see you.'],['Running meetings','Agenda, minutes, decisions and follow-up.'],['Handling money','Budgets, receipts and transparent reports to members.'],['Conflict resolution','Disagree with civility and keep the group together.'],['Representation','Carry students’ voice to management with facts, not noise.'],['Balancing grades','A leader who fails courses loses moral authority.']],
  pitfalls:['Campaign promises you have no power to keep','Spending association money without records','Fighting the school management instead of negotiating','Letting leadership destroy your grades','Handing over nothing to the next executive'],
  path:[['Weeks 1 to 2','Know yourself: take the Leadership Index and write your personal values.'],['Weeks 3 to 4','Learn the constitution of your association and the powers of your office.'],['Weeks 5 to 6','Write a manifesto you can deliver, with how and by when.'],['Weeks 7 to 8','Run one project from start to finish: plan, budget, team and report.'],['Weeks 9 to 10','Account publicly: income, spending and results.'],['Weeks 11 to 12','Prepare the handover: files, accounts, contacts and lessons for your successor.']],
  audit:'sevenc',links:[['Student Desk: grades, CV, study abroad','../students/'],['Personal Statement Writer','../students/#statement'],['Speak like a leader','#speak'],['Transfer leadership','#succession']]},
 community:{n:'Community, faith and NGO leaders',c:'#0E9F6E',h:'Serve first. Then <em>lead</em>.',lead:'For pastors, imams, traditional and town union leaders, cooperative and association chairs, NGO founders and trustees. You lead volunteers, who follow only when they trust you.',
  why:['People increasingly trust those close to them: in the 2026 Edelman Trust Barometer, trust in coworkers and one’s own employer rose while trust in national leaders fell.','That makes community and faith leaders some of the most trusted voices in society.','Servant leadership, the idea that the leader exists to serve the people, is the common thread across faith traditions and community movements worldwide.'],
  std:'Servant leadership (Greenleaf); ISO 37000 for trustees and boards; Seven Principles for anyone serving the public',
  comps:[['Servant leadership','Ask first: what do the people I serve need to grow?'],['Leading volunteers','Clear roles, appreciation and no wasted time.'],['Stewardship of funds','Two signatories, receipts, budgets and annual accounts.'],['Governance','Registered trustees, a constitution and regular meetings with minutes.'],['Community engagement','Listen before you plan, and report back after.'],['Raising the next generation','Give young people real responsibility.']],
  pitfalls:['One person controlling all the money','No written constitution or minutes','The founder who cannot hand over','Ignoring registration and compliance','Burning out the few faithful volunteers'],
  path:[['Weeks 1 to 2','Clarify the purpose: who you serve and what change you want to see.'],['Weeks 3 to 4','Register properly and adopt a constitution with trustees.'],['Weeks 5 to 6','Set up money controls: account, signatories, receipts and a budget.'],['Weeks 7 to 8','Organise volunteers into teams with leads and clear roles.'],['Weeks 9 to 10','Run one visible project and report it to members and the community.'],['Weeks 11 to 12','Name deputies and plan who leads each team if a leader leaves.']],
  audit:'nolan',links:[['Register your NGO, church or association','../#register'],['Minutes and resolutions, free','../desk/#resolution'],['Organization Desk','../organizations/'],['Lead when you are not there','#absent']]}
};
/* the services that were on the original Leaders page, kept and grouped */
const SERVICES={
 community:[
  ['Register your NGO, church or association','CAC Part F incorporated trustees, done properly by SIP Business Services.','../#register','See packages'],
  ['Meeting minutes and resolutions','Clean, ready to sign documents for your meetings, free.','../desk/#resolution','Make one'],
  ['Letterhead for your group','Official letters in 11 designs. Logo optional.','../desk/#letterhead','Design one'],
  ['Proposals and funding documents','Grant proposals, project write ups and budgets prepared with you.','wa:Hello SIPCONSULTS, our community group needs help with a proposal.','Talk to us']],
 state:[
  ['Train your legislators and executives','SIP Nations Advisory: programmes for State Houses of Assembly, ministries and agencies.','../nation/#advisory','See programmes'],
  ['Training for staff and teams','Leadership, management and digital skills by SIP Data and Research.','#train','See training'],
  ['Research, data and reports','Surveys, analysis and reports you can act on.','wa:Hello SIPCONSULTS, we would like to discuss research and data support.','Talk to us'],
  ['MSME registration drives','Help small businesses in your state register and stay compliant.','wa:Hello SIPCONSULTS, we want to discuss an MSME registration drive.','Plan one with us'],
  ['Free business tools for citizens','Point traders to free receipts, sales books and compliance checks.','../desk/','Open the tools']],
 region:[
  ['Nations Advisory for parliaments and governments','Leadership training for national parliaments, assemblies and government offices.','../nation/#advisory','See programmes'],
  ['Explore every nation','History, economy, leaders and the future of every nation on earth, free.','../nation/','Open the Nations Desk'],
  ['Policy briefs and proposals','Clear, well researched documents for partners and funders.','wa:Hello SIPCONSULTS, we need a policy brief or proposal.','Talk to us'],
  ['Conferences and leadership programmes','Speaking, facilitation and youth leadership sessions.','wa:Hello SIPCONSULTS, we would like to invite you to speak at our programme.','Invite us'],
  ['Training across states','One standard of training delivered to teams in many locations.','#train','See training']]
};

/* ---------- Grow ---------- */
const STYLES=[
 {n:'Commanding',say:'“Do what I tell you.”',use:'In a real crisis, or with a problem employee after other ways have failed.',risk:'Used often, it kills initiative and drives good people away.',climate:'Negative'},
 {n:'Visionary',say:'“Come with me.”',use:'When change needs a new vision or clear direction.',risk:'Weak with experts who know more than you, unless you listen.',climate:'Most strongly positive'},
 {n:'Affiliative',say:'“People come first.”',use:'To heal a broken team or motivate people in stressful times.',risk:'Praise alone can leave poor performance uncorrected.',climate:'Positive'},
 {n:'Democratic',say:'“What do you think?”',use:'To build buy-in, or to get input from capable people.',risk:'Endless meetings and no decision in a crisis.',climate:'Positive'},
 {n:'Pacesetting',say:'“Do as I do, now.”',use:'To get quick results from a highly skilled, motivated team.',risk:'Overused, it overwhelms people and burns them out.',climate:'Negative'},
 {n:'Coaching',say:'“Try this.”',use:'To help someone improve and build long-term strengths.',risk:'Fails when the person does not want to change.',climate:'Positive'}
];
const STYLE_Q=[
 [0,'When things go wrong, I take over and give orders.'],[1,'I explain where we are going and let people choose how to get there.'],[2,'I invest time in keeping the team happy and united.'],[3,'I ask the team to decide important things together.'],[4,'I set a very high pace and expect others to match it.'],[5,'I spend time helping people develop for the future.'],
 [0,'I expect people to follow instructions without questions.'],[1,'I paint a clear picture of the future we are building.'],[2,'I praise people often and avoid conflict.'],[3,'I hold meetings to hear everyone before I decide.'],[4,'When someone is slow, I do the work myself.'],[5,'I ask questions that help people find their own answers.']
];
const PRACTICES=[
 ['Model the way','Clarify your values and set the example.','Do one visible thing this week that matches what you ask of others.'],
 ['Inspire a shared vision','Imagine the future and enlist others in it.','Tell your team one story about the future you are building, and invite theirs.'],
 ['Challenge the process','Search for opportunities, experiment and take risks.','Ask your team: what is one thing we do only because we have always done it?'],
 ['Enable others to act','Foster collaboration and strengthen others.','Give one person a decision you would normally make.'],
 ['Encourage the heart','Recognise contributions and celebrate values and victories.','Thank one person specifically: what they did, and the difference it made.']
];
const BOOKS=[
 ['The Leadership Challenge','James Kouzes and Barry Posner','The Five Practices, from four decades of research.'],
 ['Leadership on the Line','Ronald Heifetz and Marty Linsky','How to lead adaptive change and survive it.'],
 ['The First 90 Days','Michael Watkins','How to take charge in a new role.'],
 ['The Leadership Pipeline','Ram Charan, Stephen Drotter and James Noel','The passages from leading yourself to leading an enterprise.'],
 ['The Fearless Organization','Amy Edmondson','Psychological safety for learning and growth.'],
 ['Leading Change','John Kotter','Eight steps to lead change that lasts.'],
 ['Blue Ocean Strategy','W. Chan Kim and Renée Mauborgne','Reposition by creating new space instead of fighting rivals.'],
 ['Good to Great','Jim Collins','Why some organisations make the leap and others don’t.'],
 ['Long Walk to Freedom','Nelson Mandela','Leadership through sacrifice, patience and reconciliation.'],
 ['The Trouble with Nigeria','Chinua Achebe','A short, sharp book on leadership as the heart of a nation’s problems.'],
 ['Servant Leadership','Robert K. Greenleaf','The leader as servant first.'],
 ['Turn the Ship Around!','L. David Marquet','Moving from leader-follower to leader-leader.']
];

/* ---------- People ---------- */
const OXYGEN=[
 'Is a good coach','Empowers the team and does not micromanage','Creates an inclusive team environment, showing concern for success and wellbeing','Is productive and results-oriented','Is a good communicator: listens and shares information','Supports career development and discusses performance','Has a clear vision and strategy for the team','Has key technical skills to help advise the team','Collaborates across the organisation','Is a strong decision maker'
];
const SAFETY=[
 ['If you make a mistake on this team, it is often held against you.',1],
 ['Members of this team are able to bring up problems and tough issues.',0],
 ['People on this team sometimes reject others for being different.',1],
 ['It is safe to take a risk on this team.',0],
 ['It is difficult to ask other members of this team for help.',1],
 ['No one on this team would deliberately act in a way that undermines my efforts.',0],
 ['Working with this team, my unique skills and talents are valued and used.',0]
];
const GROW_Q={
 Goal:['What do you want to achieve by the end of this conversation?','What would success look like, in numbers or results?','Why does this matter to you?'],
 Reality:['What is happening now? What have you tried?','What is in your control, and what is not?','What is really stopping you?'],
 Options:['What could you do? Give me three options.','What would you do if you knew you could not fail?','Who could help you?'],
 Will:['Which option will you take, and when exactly?','What might get in the way, and how will you handle it?','On a scale of 1 to 10, how committed are you? What would make it a 10?']
};
const ONE2ONE=[
 ['Them first (10 min)','How are you, really? What is on your mind? What is going well?'],
 ['Priorities (10 min)','Progress on their top three. Where are they stuck? What do they need from you?'],
 ['Feedback both ways (5 min)','One thing to keep doing, one thing to change. Ask: what should I do differently?'],
 ['Growth (5 min)','What skill do they want to build? What stretch opportunity is next?']
];

/* ---------- Uncertainty ---------- */
const CYNEFIN={
 clear:{n:'Clear',seq:'Sense, categorise, respond',p:'Best practice',d:'Cause and effect are obvious to everyone. There is a known right answer.',do:['Use the checklist or standard procedure','Delegate it','Watch for complacency: clear situations can tip into chaos'],ex:'Payroll, a routine registration, a standard maintenance job.'},
 complicated:{n:'Complicated',seq:'Sense, analyse, respond',p:'Good practice',d:'There is a right answer, but finding it needs analysis or experts.',do:['Get the right experts and the data','Consider several good options','Decide, and do not let analysis go on for ever'],ex:'Choosing a new system, a legal question, an engineering fault.'},
 complex:{n:'Complex',seq:'Probe, sense, respond',p:'Emergent practice',d:'Cause and effect can only be understood afterwards. Experts disagree. The situation keeps changing.',do:['Run small, safe-to-fail experiments','Amplify what works and stop what does not','Encourage diverse views and keep communicating'],ex:'Entering a new market, changing a culture, a new policy with unknown effects.'},
 chaotic:{n:'Chaotic',seq:'Act, sense, respond',p:'Novel practice',d:'No clear cause and effect. Harm is happening now.',do:['Act at once to stabilise: stop the bleeding','Take clear command and communicate often','Once stable, move the situation into complex and learn'],ex:'A fire, a violent incident, a sudden collapse of a key system, a public scandal breaking.'}
};
const ADAPTIVE=[
 'The problem keeps coming back after we fix it.','People disagree about what the problem even is.','Solving it requires people to change their habits, values or beliefs.','No expert or rulebook has the answer.','Some people will lose something they value if we solve it.'
];
const CRISIS=[
 ['Hour 0 to 1','Make people safe. Confirm facts. Name one person in charge. Start a written log with times.'],
 ['Hours 1 to 6','Form a small crisis team. Contain the damage. Send a first short message to staff and those affected: what you know, what you are doing, when you will update.'],
 ['Hours 6 to 24','Brief your board, partners and regulators. Set a fixed update rhythm. Decide the spokesperson. Correct rumours with facts.'],
 ['Hours 24 to 72','Stabilise operations. Support affected people. Start the recovery plan. Begin a no-blame review of causes.'],
 ['After','Publish what you learned and what you changed. Thank people. Update your continuity plan.']
];

/* ---------- Reposition ---------- */
const SIGNALS=[
 'Sales or membership are flat or falling for two quarters or more.','Margins are shrinking even when sales grow.','Customers or citizens ask for things you do not offer.','Your best people are leaving for newer competitors.','Competitors copy you easily, so you compete on price.','Technology or regulation has changed how your sector works.','Your own team cannot explain what makes you different.','You are still proud of a past success that no longer pays.'
];
const STARS={
 'Start-up':{d:'Assembling people, money and technology to launch something new.',pri:['Build the founding team','Define the strategy and the first offer','Secure funding and early customers'],trap:'Moving in too many directions at once.'},
 'Turnaround':{d:'Saving an organisation that everyone agrees is in trouble.',pri:['Stop the bleeding fast','Cut what does not work','Secure early wins to restore belief'],trap:'Moving too slowly, or keeping the wrong people.'},
 'Accelerated growth':{d:'Scaling up something that already works.',pri:['Build structures, processes and systems','Hire and onboard many people well','Keep quality while you grow'],trap:'Growing faster than your systems and cash.'},
 'Realignment':{d:'Revitalising an organisation that is drifting towards trouble, often in denial.',pri:['Build awareness that change is needed','Refocus strategy and structure','Use data to break denial'],trap:'People do not see the problem yet, so they resist.'},
 'Sustaining success':{d:'Keeping a successful organisation strong and taking it higher.',pri:['Learn deeply before you change anything','Protect what works','Find the next growth path before you need it'],trap:'Making changes just to make your mark.'}
};
const KOTTER=[
 ['Create a sense of urgency','A clear case that the status quo is riskier than change.'],
 ['Build a guiding coalition','A group with power, credibility and skill to lead the change.'],
 ['Form a strategic vision','What the future looks like and how you will get there.'],
 ['Enlist a volunteer army','Communicate the vision so many people want to help.'],
 ['Remove barriers','Change structures, rules and people that block progress.'],
 ['Generate short-term wins','Visible results within months, celebrated.'],
 ['Sustain acceleration','Use credibility from early wins to change more.'],
 ['Anchor the change in culture','Show how the new ways caused success; build them into hiring and promotion.']
];

/* ---------- Succession ---------- */
const READY=[
 'At least one person could step into my role within 30 days.','I have told the board or my seniors who that person is.','My successor has already done parts of my job while I watched.','The way my key work is done is written down.','Key relationships (partners, funders, officials) know more than one person in our organisation.','Bank, legal and digital access does not depend on me alone.','We have an emergency plan for who acts within 24 hours if I am suddenly absent.','We review our succession plan at least twice a year.','We develop leaders at every level, not only at the top.','I would be comfortable leaving within 12 months if I had to.'
];
const TRANSITION=[
 ['12 months before','Agree the timeline with the board or seniors. Confirm the successor or begin the search.'],
 ['9 months before','Share more decisions with the successor. Introduce them to key relationships.'],
 ['6 months before','Write the handover dossier. Successor leads parts of meetings and projects.'],
 ['3 months before','Announce the transition clearly. Successor leads; you advise.'],
 ['Handover day','Formal handover of documents, money, access and authority, with a signed note.'],
 ['First 90 days after','Step away. Be available only when asked. Do not undermine the new leader in public or private.']
];
const NINETY=[
 ['Prepare yourself','Let go of the old role mentally. The skills that got you here will not be enough.'],
 ['Learn fast','Meet people one by one. Ask: what is working, what is not, what would you change?'],
 ['Match strategy to the situation','Is this a start-up, turnaround, growth, realignment or sustaining success? Each needs a different approach.'],
 ['Secure early wins','Pick two or three visible improvements you can deliver in 90 days.'],
 ['Agree success with your boss or board','What does success look like, by when, and how will it be measured?'],
 ['Build your team','Assess the team you inherit. Move fast but fairly on the people you need.'],
 ['Create alliances','Win support beyond your direct authority.']
];

/* ---------- When you are not there ---------- */
const DELEG=['Tell','Sell','Consult','Agree','Advise','Inquire','Delegate'];
const DELEG_D=['I decide and tell them.','I decide and explain why.','I ask for input, then I decide.','We decide together.','They decide; I give my opinion.','They decide, then tell me.','They decide. I do not need to know.'];
const DELEG_AREAS=['Spending below ₦100,000','Hiring junior staff','Customer complaints and refunds','Choosing suppliers','Social media posts','Daily work schedules','Signing contracts','Public statements to the press'];

/* ---------- Library: global frameworks ---------- */
const LIB=[
 ['Five Practices of Exemplary Leadership','Kouzes and Posner, 1983 onwards','Model the way, inspire a shared vision, challenge the process, enable others to act, encourage the heart.','Growing as a leader at any level','grow'],
 ['Project Oxygen','Google People Analytics, 2008 and 2018','Ten behaviours of the most effective managers, from coaching to decision making.','Managing people','people'],
 ['Psychological safety','Amy Edmondson, 1999; Google Project Aristotle, 2012','A shared belief that the team is safe for speaking up and taking risks.','Building teams that learn','people'],
 ['Six leadership styles','Daniel Goleman, Harvard Business Review, 2000','Commanding, visionary, affiliative, democratic, pacesetting and coaching. The best leaders use several.','Choosing how to lead each situation','grow'],
 ['The Leadership Pipeline','Charan, Drotter and Noel, 2001','Six passages from managing self to leading an enterprise, each needing new skills, time and values.','Promotions and development','grow'],
 ['Adaptive leadership','Ronald Heifetz, Harvard Kennedy School','Technical problems have known fixes. Adaptive challenges need people to learn and change.','Problems that keep coming back','uncertainty'],
 ['Cynefin framework','Dave Snowden, 1999','Clear, complicated, complex and chaotic situations each need a different way of deciding.','Leading in uncertainty','uncertainty'],
 ['Kotter’s 8 steps','John Kotter, Leading Change, 1996','From urgency to anchoring change in culture.','Leading change','reposition'],
 ['Blue Ocean Strategy','Kim and Mauborgne','Eliminate, reduce, raise and create to escape crowded competition.','Repositioning','reposition'],
 ['STARS model','Michael Watkins, The First 90 Days','Start-up, turnaround, accelerated growth, realignment, sustaining success.','New roles and repositioning','reposition'],
 ['Mission command','US Army ADP 6-0, 2019','Clear intent, mission orders and disciplined initiative let people act without you.','Leading when you are not there','absent'],
 ['Seven levels of delegation','Jurgen Appelo, Management 3.0, 2010','From tell to delegate: decide how much authority to give for each decision area.','Delegation','absent'],
 ['ISO 22301 business continuity','International Organization for Standardization','Business impact analysis and the maximum tolerable period of disruption.','Continuity when key people are absent','absent'],
 ['ISO 37000 governance','ISO, 2021','The first global benchmark for good governance: 11 principles led by purpose.','Boards and organisations','business'],
 ['Seven Principles of Public Life','UK Committee on Standards in Public Life, 1995','Selflessness, integrity, objectivity, accountability, openness, honesty, leadership.','Public office and public trust','political'],
 ['Latimer House Principles','Commonwealth, endorsed in Abuja, 2003','Accountability of and relationship between the executive, legislature and judiciary.','Legislators and governments','political'],
 ['Social Change Model','Higher Education Research Institute, UCLA, 1996','Seven Cs of leadership for the common good, open to every student.','Student leaders','student'],
 ['Servant leadership','Robert K. Greenleaf, 1970','The leader is servant first, measured by the growth of those served.','Community and faith leaders','community'],
 ['GROW coaching model','John Whitmore and colleagues','Goal, reality, options, will: the simplest coaching conversation.','Coaching','people'],
 ['Public narrative','Marshall Ganz, Harvard Kennedy School','Story of self, story of us, story of now: how leaders move people to act.','Speaking and mobilising','speak']
];

/* ---------- Training ---------- */
const PROGRAMMES=[
 ['Emerging Leaders Bootcamp','New supervisors, team leads, young professionals','Leading yourself and others: feedback, delegation, one-to-ones, decisions and the Leadership Index with 360 feedback.','2 days or 4 evenings'],
 ['Executive and Board Governance','Founders, CEOs, directors, trustees','ISO 37000 governance, strategy, oversight, risk and succession for boards and top teams.','1 to 2 days'],
 ['Public Office and Legislative Leadership','Legislators, councillors, aides, public officers','Ethics in office, representation, lawmaking, oversight and public communication.','Through SIP Nations Advisory'],
 ['Student Leaders Summit','Student union, departmental and club executives','Social Change Model, running meetings, money and handover, and campaign ethics.','1 day'],
 ['Leading in Uncertainty','Management teams','Cynefin, adaptive challenges, crisis protocol and scenario planning, with live simulations.','1 day'],
 ['Succession and Transition Clinic','Founders, family businesses, NGOs, churches','Readiness review, successor development, handover dossier and the first 90 days.','Half day plus follow-up'],
 ['Keynotes and conferences','Conferences, retreats, graduations','Inspiring, practical talks on leadership, legacy and nation building.','30 to 90 minutes']
];

/* ---------- Hall of Leaders: leaders of your kind ----------
   [Wikipedia title, name, kinds, flag, years, known for, patterns [[what they did, what you can do]], honest caution or ''] */
const HALL=[
 ['Nelson Mandela','Nelson Mandela',['political','student'],'za','1918 to 2013','Led the end of apartheid and became South Africa’s first democratically elected president (1994 to 1999).',[
  ['As a student at Fort Hare he joined a student protest and was expelled rather than give up his stand.','Take one principled stand this year, even if it costs you a position.'],
  ['During 27 years in prison he studied, and learned Afrikaans to understand the people who opposed him.','Learn the language, history and fears of those who oppose you.'],
  ['He served one term as president and stepped down in 1999.','Decide in advance when and how you will hand over.']],''],
 ['Lee Kuan Yew','Lee Kuan Yew',['political'],'sg','1923 to 2015','First Prime Minister of Singapore (1959 to 1990), who led its rise from a small port to a global economy.',[
  ['He made merit and clean government central to the civil service.','Make merit and honest dealing non-negotiable in your team.'],
  ['He studied what worked in other countries and adapted it to Singapore.','Study the best in your field abroad, then adapt it to your context.'],
  ['He prepared successors and stepped down as prime minister in 1990.','Groom your successor years before you need one.']],'Critics point to tight limits on press freedom and political opposition during his rule.'],
 ['Abraham Lincoln','Abraham Lincoln',['political'],'us','1809 to 1865','16th President of the United States, who led the country through civil war and issued the Emancipation Proclamation (1863).',[
  ['With very little formal schooling, he educated himself by reading constantly.','Read for at least 30 minutes every day.'],
  ['He brought his former rivals for the presidency into his cabinet.','Bring your strongest critics into your inner circle.'],
  ['He sometimes wrote angry letters and never sent them.','Write the angry message, sleep on it, and do not send it.']],''],
 ['Winston Churchill','Winston Churchill',['political'],'gb','1874 to 1965','British Prime Minister who led Britain through the Second World War.',[
  ['He drafted and rehearsed his great speeches with care.','Prepare and rehearse your most important words.'],
  ['He came back from major failures, including Gallipoli and years out of office in the 1930s.','Treat a failure as a chapter, not the whole story.'],
  ['He wrote constantly and won the Nobel Prize in Literature in 1953.','Write down your thinking. Writing sharpens leadership.']],'His record on empire, including in India, is strongly criticised.'],
 ['Julius Nyerere','Julius Nyerere',['political'],'tz','1922 to 1999','Founding President of Tanzania, known as Mwalimu, the teacher.',[
  ['He was a teacher and kept the title Mwalimu all his life.','Lead by teaching. Explain the why, not only the what.'],
  ['He promoted Swahili as a shared national language across more than 120 ethnic groups.','Find the common language that unites your people.'],
  ['He retired voluntarily in 1985 and later admitted that some of his policies had failed.','Admit what did not work, and hand over while you are still respected.']],'His Ujamaa village policy hurt the economy and is widely judged a failure.'],
 ['Kwame Nkrumah','Kwame Nkrumah',['political','student'],'gh','1909 to 1972','Led the Gold Coast to independence as Ghana in 1957 and championed African unity.',[
  ['As a student in London he was active in the West African Students’ Union.','Use your student years to build networks and ideas.'],
  ['He founded the Convention People’s Party with a simple goal: self-government now.','State your mission in a few words anyone can repeat.'],
  ['He mobilised ordinary people through mass rallies and organisation.','Organise people, not only arguments.']],'Ghana became a one-party state in 1964 and he was overthrown in 1966: power without checks undid a great beginning.'],
 ['Nnamdi Azikiwe','Nnamdi Azikiwe',['political','community'],'ng','1904 to 1996','First President of Nigeria and a leading voice of independence.',[
  ['He studied in the United States and returned home to build.','Learn abroad, then bring it home.'],
  ['He founded the West African Pilot newspaper in 1937 to spread ideas.','Own a platform where you can share your ideas consistently.'],
  ['He founded the University of Nigeria, Nsukka, in 1960.','Build an institution that will outlive you.']],''],
 ['Obafemi Awolowo','Obafemi Awolowo',['political'],'ng','1909 to 1987','Premier of the Western Region of Nigeria, who introduced free primary education there in 1955.',[
  ['He made free primary education his flagship policy.','Invest in people first. Education compounds.'],
  ['He planned carefully and set out his ideas in many books.','Write your plan and your philosophy down.'],
  ['He built a disciplined party with a clear programme.','Build a team around a written programme, not a personality.']],''],
 ['Seretse Khama','Seretse Khama',['political'],'bw','1921 to 1980','First President of Botswana, who turned one of the world’s poorest countries into a stable, fast-growing democracy.',[
  ['He built strong, clean institutions from independence.','Build systems that work whoever is in charge.'],
  ['Botswana managed its diamond wealth carefully for the long term.','Treat windfalls as seed, not as harvest.'],
  ['He kept regular elections and the rule of law.','Accept checks on your power. They protect your legacy.']],''],
 ['Mahatma Gandhi','Mahatma Gandhi',['political','community'],'in','1869 to 1948','Led India’s non-violent movement for independence.',[
  ['He lived simply and spun his own cloth, living the message he preached.','Live the change you ask others to make.'],
  ['The Salt March of 1930 turned a simple act into a national movement.','Find one simple, symbolic action people can join.'],
  ['He walked and travelled widely to meet ordinary people.','Go to the people. Do not wait for them to come to you.']],''],
 ['Ellen Johnson Sirleaf','Ellen Johnson Sirleaf',['political'],'lr','Born 1938','Africa’s first elected female head of state, President of Liberia from 2006 to 2018, Nobel Peace Prize 2011.',[
  ['She rebuilt a country after civil war.','In a crisis, rebuild trust and basic systems first.'],
  ['In 2018 she handed over in Liberia’s first peaceful democratic transfer of power in decades.','Make a peaceful handover part of your legacy.'],
  ['She built a career in banking and international institutions before high office.','Build deep competence before you seek the top job.']],''],
 ['Angela Merkel','Angela Merkel',['political'],'de','Born 1954','Chancellor of Germany from 2005 to 2021, trained as a scientist.',[
  ['Trained as a physicist, she was known for evidence-based decisions.','Ask for the evidence before you decide.'],
  ['She was known for a calm, steady style in crises.','Stay calm. Your team takes its temperature from you.'],
  ['She chose not to run again and left office in 2021.','Leave on your own terms.']],''],
 ['Kofi Annan','Kofi Annan',['political'],'gh','1938 to 2018','Secretary-General of the United Nations (1997 to 2006), Nobel Peace Prize 2001.',[
  ['He rose from within the UN system, starting in 1962.','Master the system from the inside before you lead it.'],
  ['He championed the Millennium Development Goals in 2000.','Set a few clear, measurable goals the whole world can rally behind.'],
  ['He was known for quiet diplomacy and listening.','Listen more than you speak, especially in conflict.']],''],
 ['Ngozi Okonjo-Iweala','Ngozi Okonjo-Iweala',['political','business'],'ng','Born 1954','First woman and first African Director-General of the World Trade Organization, and twice Nigeria’s finance minister.',[
  ['She built a career at the World Bank and returned to serve at home.','Use global experience to serve where you come from.'],
  ['As finance minister she negotiated major debt relief for Nigeria with the Paris Club in 2005.','Take on the hardest negotiation; prepare with facts.'],
  ['She broke barriers as the first woman and first African in her WTO role.','Do not wait for someone like you to go first.']],''],
 ['Aliko Dangote','Aliko Dangote',['business'],'ng','Born 1957','Founder of the Dangote Group, Africa’s largest industrial conglomerate.',[
  ['He started as a trader in 1977 and moved into manufacturing.','Start where you are, then move up the value chain.'],
  ['He built factories to produce at home what Nigeria imported, such as cement and sugar.','Look for what your market imports and make it locally.'],
  ['He took on very large projects, including a major oil refinery in Lagos.','Think bigger than your current size.']],''],
 ['Ratan Tata','Ratan Tata',['business'],'in','1937 to 2024','Chairman of the Tata Group (1991 to 2012), who made it a global group.',[
  ['He led global acquisitions, including Jaguar Land Rover in 2008.','Think globally even when you start locally.'],
  ['He was known for integrity and humility in business.','Let your values be your brand.'],
  ['Most Tata Group profits go to charitable trusts.','Build giving into the structure of what you own.']],''],
 ['Indra Nooyi','Indra Nooyi',['business'],'in','Born 1955','Chief Executive of PepsiCo (2006 to 2018).',[
  ['She led with a strategy called Performance with Purpose.','Tie your results to a purpose people believe in.'],
  ['She wrote letters to the parents of her senior executives to thank them.','Thank the people behind your people.'],
  ['She thought long term about health and the future of the business.','Ask what your organisation must be in ten years, and start now.']],''],
 ['Akio Morita','Akio Morita',['business'],'jp','1921 to 1999','Co-founder of Sony, who helped build Japan’s first truly global brands.',[
  ['He co-founded Sony in 1946 in post-war Japan.','Start even when conditions are hard.'],
  ['He moved to the United States for a time to understand the market.','Live close to the customers you want to win.'],
  ['He backed the Walkman in 1979 despite doubts.','Trust your conviction when you know your customer.']],''],
 ['Steve Jobs','Steve Jobs',['business'],'us','1955 to 2011','Co-founder of Apple.',[
  ['When he returned to Apple in 1997 he cut the product line down to a few.','Focus: say no to good ideas so you can say yes to great ones.'],
  ['He was pushed out of Apple in 1985 and came back to lead it again.','A setback can prepare you for a bigger comeback.'],
  ['He obsessed over design and the customer’s experience.','Care about the details your customer feels.']],'Colleagues often described him as harsh to work for.'],
 ['Mo Ibrahim','Mo Ibrahim',['business','political'],'sd','Born 1946','Founder of Celtel, a mobile network across Africa, and of the Mo Ibrahim Foundation for good governance.',[
  ['He built a mobile network across Africa when others saw only risk.','See opportunity where others see risk, then manage the risk.'],
  ['He was known for refusing to pay bribes.','Decide your red lines before you are tested.'],
  ['He used his wealth to promote good governance through the Ibrahim Index and Prize.','Invest in fixing the system, not only your business.']],''],
 ['Strive Masiyiwa','Strive Masiyiwa',['business'],'zw','Born 1961','Founder of Econet, a telecoms and technology group.',[
  ['He fought a long legal battle to win a licence for his mobile network.','Persist through the long fight when you are right.'],
  ['He mentors millions of young Africans through his social media posts.','Share what you know freely. It multiplies your impact.'],
  ['He backs education through scholarships.','Invest in the next generation of leaders.']],''],
 ['Warren Buffett','Warren Buffett',['business'],'us','Born 1930','Chairman of Berkshire Hathaway and one of the most successful investors in history.',[
  ['He spends much of his day reading.','Protect time every day to read and think.'],
  ['He trusts the managers of Berkshire’s companies to run them with little interference.','Hire people you trust, then let them lead.'],
  ['He pledged to give away most of his wealth.','Decide now what your wealth is for.']],''],
 ['Muhammad Yunus','Muhammad Yunus',['business','community'],'bd','Born 1940','Founder of Grameen Bank and a pioneer of microcredit, Nobel Peace Prize 2006.',[
  ['He began by lending a small sum from his own pocket to a group of village women.','Start with one small experiment you can fund yourself.'],
  ['Grameen Bank lent mainly to poor women without collateral.','Serve the people the system ignores.'],
  ['He turned a small idea into a global model.','Prove it small, then scale it.']],''],
 ['Malala Yousafzai','Malala Yousafzai',['student','community'],'pk','Born 1997','Advocate for girls’ education and the youngest Nobel Peace Prize laureate (2014).',[
  ['As a schoolgirl she wrote a blog about life under the Taliban.','Use your voice now. You do not need permission to speak up.'],
  ['After surviving an attack in 2012, she kept campaigning.','Turn your pain into a platform for others.'],
  ['She founded the Malala Fund to back girls’ education worldwide.','Turn a cause into an organisation.']],''],
 ['Steve Biko','Steve Biko',['student','political'],'za','1946 to 1977','Student leader and founder of the Black Consciousness Movement in South Africa.',[
  ['As a medical student he co-founded the South African Students’ Organisation.','Start the organisation your fellow students need.'],
  ['He taught that freedom begins in the mind and with self-belief.','Change how people see themselves first.'],
  ['His writings were collected as I Write What I Like.','Write your ideas down. They can outlive you.']],''],
 ['Martin Luther King Jr.','Martin Luther King Jr.',['community','political'],'us','1929 to 1968','Pastor and leader of the American civil rights movement, Nobel Peace Prize 1964.',[
  ['At 26 he led the Montgomery bus boycott (1955 to 1956).','You are not too young to lead something important.'],
  ['He trained followers in non-violence and built alliances across churches and groups.','Train your people and build coalitions.'],
  ['His speeches, like I Have a Dream (1963), gave people a shared vision.','Paint a picture of the future people can see.']],''],
 ['Desmond Tutu','Desmond Tutu',['community','political'],'za','1931 to 2021','Archbishop and anti-apartheid leader who chaired South Africa’s Truth and Reconciliation Commission.',[
  ['He spoke the truth to all sides, including his allies.','Hold your own side to the same standard.'],
  ['He chaired the Truth and Reconciliation Commission from 1996.','Choose healing and truth over revenge.'],
  ['He was known for humour and joy even in hard times.','Joy is a leadership tool. Use it.']],''],
 ['Mother Teresa','Mother Teresa',['community'],'in','1910 to 1997','Founder of the Missionaries of Charity in Kolkata, Nobel Peace Prize 1979.',[
  ['She started by herself, serving the poorest in the streets.','Start serving with what you have, today.'],
  ['She built an organisation that spread to many countries.','Build something others can join and continue.'],
  ['Her days followed a disciplined routine of prayer and work.','Keep a daily discipline that anchors you.']],'Critics questioned the standard of medical care in some of her homes.'],
 ['Wangari Maathai','Wangari Maathai',['community'],'ke','1940 to 2011','Founder of the Green Belt Movement and the first African woman to win the Nobel Peace Prize (2004).',[
  ['She started the Green Belt Movement in 1977 by planting trees with women.','Find a small action millions can repeat.'],
  ['She was the first woman in East and Central Africa to earn a doctorate.','Break the barrier in front of you; others will follow.'],
  ['She faced arrest and attacks and kept going.','Courage is a habit. Practise it in small things first.']],''],
 ['Funmilayo Ransome-Kuti','Funmilayo Ransome-Kuti',['community','political'],'ng','1900 to 1978','Educator and activist who led the Abeokuta Women’s Union against unfair taxes.',[
  ['She organised market women into a powerful union.','Organise the people around you into a force.'],
  ['She ran literacy classes for women.','Educate the people you want to lead.'],
  ['Her campaign forced change from traditional authorities in the late 1940s.','Ordinary people, organised, can change powerful systems.']],''],
 ['Florence Nightingale','Florence Nightingale',['community'],'gb','1820 to 1910','Founder of modern nursing and a pioneer of using statistics to drive reform.',[
  ['She used data and clear diagrams to show that poor sanitation was killing soldiers.','Use data and simple pictures to persuade.'],
  ['She founded a nursing school in London in 1860.','Train others so your standards spread.'],
  ['She worked through the night on the wards, earning the name The Lady with the Lamp.','Be present where the work is hardest.']],'']
];
const KINDS={political:'Political and public',business:'Business',student:'Students and youth',community:'Faith and community'};
const UNIVERSAL=[
 ['Read and studied all their life','Read for 30 minutes every day.'],
 ['Served others before leading them','Volunteer to serve before you ask to lead.'],
 ['Wrote down their ideas and vision','Write your vision and principles on one page this week.'],
 ['Built a strong team around them','Name the three people you need, and invite them in.'],
 ['Persisted through failure, prison or exile','Write down your biggest setback and the lesson it taught you.'],
 ['Started small and scaled','Start one small experiment this month.'],
 ['Learned from other countries or fields','Study one leader or organisation outside your field each month.'],
 ['Built institutions that outlived them','Turn one personal habit of yours into a written system.'],
 ['Spoke in simple, memorable words','Say your mission in ten words or fewer.'],
 ['Prepared successors or handed over power','Name your successor and teach them one part of your role.'],
 ['Took a costly stand on principle','Decide your red lines before you are tested.'],
 ['Stayed close to ordinary people','Spend one hour a week with the people you serve, listening.']
];
const RESEARCH=[
 ['Full biography (Wikipedia)',t=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(t.replace(/ /g,'_'))],
 ['Their words (Wikiquote)',t=>'https://en.wikiquote.org/wiki/'+encodeURIComponent(t.replace(/ /g,'_'))],
 ['Britannica',t=>'https://www.britannica.com/search?query='+encodeURIComponent(t)],
 ['Books by and about them (Open Library)',t=>'https://openlibrary.org/search?q='+encodeURIComponent(t)],
 ['Free books, speeches and archives (Internet Archive)',t=>'https://archive.org/search?query='+encodeURIComponent(t)],
 ['Google Books',t=>'https://www.google.com/search?tbm=bks&q='+encodeURIComponent(t)],
 ['Academic research (Google Scholar)',t=>'https://scholar.google.com/scholar?q='+encodeURIComponent('"'+t+'" leadership')],
 ['Speeches and interviews (YouTube)',t=>'https://www.youtube.com/results?search_query='+encodeURIComponent(t+' speech')]
];
