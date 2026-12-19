export type SearchCategory =
  | 'all'
  | 'patients'
  | 'litigation'
  | 'evidence'
  | 'fda-science'
  | 'documentaries';

export interface SearchEntry {
  readonly title: string;
  readonly route: string;
  readonly category: Exclude<SearchCategory, 'all'>;
  readonly categoryLabel: string;
  readonly summary: string;
  readonly keywords: readonly string[];
}

export const SITE_SEARCH_INDEX: readonly SearchEntry[] = [
  // Litigation & Core Legal Pages
  {
    title: 'Introduction — Wrongful SSRI Convictions',
    route: '/',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'Overview of Benjamin Bathen’s wrongful conviction, SSRI behavioral toxicity, Lexapro medication guide, and appellate record.',
    keywords: ['home', 'benjamin bathen', 'lexapro', 'escitalopram', 'ssri', 'wrongful conviction', 'medication guide', 'overview']
  },
  {
    title: 'Are SSRIs Illegal? — Statutory & Pharmacological Analysis',
    route: '/ssris-illegal',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'Comprehensive legal and pharmacological analysis of SSRI prescribing, FDA labeling, clinical trial suppression, and involuntary intoxication.',
    keywords: ['ssri', 'illegal', 'statute', 'prozac', 'lexapro', 'citalopram', 'zoloft', 'paxil', 'fda', 'black box warning']
  },
  {
    title: 'The Law — California Penal Code § 422 & Involuntary Intoxication',
    route: '/law',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'Elements of California Penal Code § 422 criminal threats, sustained fear, immediacy, and involuntary intoxication defenses.',
    keywords: ['penal code 422', 'pc 422', 'criminal threats', 'involuntary intoxication', 'sustained fear', 'law', 'california']
  },
  {
    title: 'Immediate — Penal Code § 422 Immediacy Requirement',
    route: '/immediate',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'Analysis of the statutory immediacy requirement under California Penal Code § 422 and geographic distance.',
    keywords: ['immediate', 'immediacy', 'pc 422', 'penal code 422', 'voicemail', 'virginia', 'california']
  },
  {
    title: 'Trial Transcript Archive',
    route: '/transcript',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'Complete trial transcript reference for People v. Bathen and links to key impeachment excerpts.',
    keywords: ['transcript', 'trial', 'court', 'testimony', 'people v bathen', 'pdf']
  },
  {
    title: 'State Habeas Petition & Ineffective Assistance of Counsel (IAC)',
    route: '/state-habeas-petition',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'State habeas petition filing, Superior Court Judge Walsh denial, Court of Appeal denial, and DNA evidence claims.',
    keywords: ['habeas', 'petition', 'iac', 'ineffective assistance', 'walsh', 'appeal', 'dna', 'pdf']
  },
  {
    title: 'Litigation Results & Appellate Record',
    route: '/results',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'Summary of trial, appellate, and habeas outcomes in People v. Bathen.',
    keywords: ['results', 'outcome', 'verdict', 'appeal', 'habeas']
  },
  {
    title: 'Judicial Analysis — Errors in People v. Bathen',
    route: '/judicial-analysis',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'Detailed judicial error review paired with live OpenFDA FAERS reaction comparisons across SSRIs and SNRIs.',
    keywords: ['judicial analysis', 'venlafaxine', 'duloxetine', 'citalopram', 'escitalopram', 'faers', 'openfda', 'court errors']
  },
  {
    title: 'U.S. v. Forest Laboratories — Public Interest & Settlement',
    route: '/us-vs-forest',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'Federal enforcement actions against Forest Laboratories regarding off-label pediatric marketing of Celexa and Lexapro.',
    keywords: ['forest laboratories', 'celexa', 'lexapro', 'doj', 'settlement', 'off-label', 'pediatric']
  },
  {
    title: 'Forest Laboratories Criminal Plea & Unsealed Fraud (DOJ 10-1028)',
    route: '/forrest',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'September 2010 DOJ $313M criminal plea and civil settlement, Study 94404 suppression, CIT-MD-18 manipulation, and full DOJ PDF.',
    keywords: ['forest laboratories', 'forrest', 'doj', '313 million', 'cit-md-18', '94404', 'celexa', 'lexapro', 'levothroid', 'obstruction']
  },
  {
    title: 'California Attorney General Rob Bonta Record',
    route: '/rob-bonta',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'Correspondence with the California Attorney General’s Office and refusal to investigate SSRI-linked harm.',
    keywords: ['rob bonta', 'attorney general', 'doj', 'california', 'milpitas', 'pham', 'nguyen']
  },
  {
    title: 'Contact & Conviction Review Inquiry (SDCDA)',
    route: '/contact',
    category: 'litigation',
    categoryLabel: 'Litigation',
    summary: 'San Diego County District Attorney Conviction & Sentencing Review Unit contact details, pre-filled inquiry composer, and Memorandum of Points & Authorities PDF.',
    keywords: ['contact', 'casru', 'sdcda', 'san diego', 'district attorney', 'memorandum', 'anello', 'conviction review']
  },

  // Evidence of Innocence & Involuntary Movements
  {
    title: 'Prosecutor Web Poll — San Diego County DA',
    route: '/web-poll',
    category: 'evidence',
    categoryLabel: 'Evidence',
    summary: 'Poll of San Diego County prosecutors showing 47 "No" responses regarding guilt on three counts of Penal Code § 422.',
    keywords: ['web poll', 'prosecutors', 'sdcda', '47', 'pc 422', 'san diego']
  },
  {
    title: 'Exculpatory DNA Evidence — CYP450 Pharmacogenetics',
    route: '/dna-evidence',
    category: 'evidence',
    categoryLabel: 'Evidence',
    summary: 'Forensic CYP450 DNA analysis by Selma Eikelenboom showing impaired SSRI metabolism and heightened neuropsychiatric toxicity risk.',
    keywords: ['dna', 'cyp450', 'cyp2d6', 'cyp2c19', 'pharmacogenetics', 'eikelenboom', 'metabolism', 'exculpatory']
  },
  {
    title: 'Timeline — People v. Bathen & Key Milestones (1991–2024)',
    route: '/timeline',
    category: 'evidence',
    categoryLabel: 'Evidence',
    summary: 'Filterable chronological record from 1991 FDA hearings through 2008 cross-state care records, 2018 trial, habeas, and 2024 events.',
    keywords: ['timeline', 'chronology', '1991', '2004', '2008', '2018', '2024', 'disney', 'harmonix', 'milestones']
  },
  {
    title: 'False Testimony & Impeachment Exhibits',
    route: '/false-testimony',
    category: 'evidence',
    categoryLabel: 'Evidence',
    summary: 'Sworn trial testimony contrasted with contemporaneous emails, phone records, Disney & Harmonix employment verifications, and California perjury statutes.',
    keywords: ['false testimony', 'perjury', 'carolyn jacobs', 'harmonix', 'disney', 'phone records', 'massachusetts', 'impeachment']
  },
  {
    title: 'FRIM — Forensic Records & Cell Tower Maps',
    route: '/frim',
    category: 'evidence',
    categoryLabel: 'Evidence',
    summary: 'Discovery records, cell tower maps, and geographic verification exhibits.',
    keywords: ['frim', 'cell tower', 'discovery', 'maps', 'location', 'evidence']
  },
  {
    title: 'Judicial Misconduct — Judge Stephanie Sontag Dossier',
    route: '/judicial-misconduct',
    category: 'evidence',
    categoryLabel: 'Evidence',
    summary: 'Documented judicial conduct record, impeachment table, clinical evidence, and courtroom exhibits.',
    keywords: ['judicial misconduct', 'stephanie sontag', 'judge sontag', 'courtroom', 'exhibits']
  },
  {
    title: 'Dr. Carolyn Jacobs — Licensure & Conduct Record',
    route: '/carolyn-jacobs',
    category: 'evidence',
    categoryLabel: 'Evidence',
    summary: 'Documentation regarding cross-state telehealth sessions, California/Massachusetts licensing rules, and trial testimony.',
    keywords: ['carolyn jacobs', 'therapist', 'psychologist', 'telehealth', 'license', 'chula vista', 'massachusetts']
  },
  {
    title: 'Akathisia — Severe Medication-Induced Restlessness & Violence',
    route: '/akathisia',
    category: 'evidence',
    categoryLabel: 'Involuntary Movements',
    summary: 'Clinical overview and video documentation of SSRI-induced akathisia, an agonizing inner restlessness linked to suicide and violence.',
    keywords: ['akathisia', 'restlessness', 'involuntary movements', 'ssri', 'agitation', 'suicide', 'violence']
  },
  {
    title: 'Tardive Dyskinesia — Clinical Videos & FDA FAERS Data',
    route: '/tardive-dyskinesia',
    category: 'evidence',
    categoryLabel: 'Involuntary Movements',
    summary: 'Clinical video gallery, live OpenFDA FAERS metrics for Austedo and Ingrezza, patient stories, and Joey Marino tribute.',
    keywords: ['tardive dyskinesia', 'td', 'austedo', 'ingrezza', 'joey marino', 'involuntary movements', 'antipsychotics', 'ssri']
  },
  {
    title: 'Medically Induced Tremor & Victim Impact Analysis',
    route: '/medically-induced-tremor',
    category: 'evidence',
    categoryLabel: 'Involuntary Movements',
    summary: 'Analysis of medication-induced tremor symptoms compared against Dr. Jacobs’s Victim Impact Statement PDF.',
    keywords: ['tremor', 'medically induced tremor', 'victim impact statement', 'jacobs', 'side effects']
  },

  // FDA & Scientific Research
  {
    title: 'FDA FAERS Statistics — Lexapro & Escitalopram Adverse Events',
    route: '/fda-statistics',
    category: 'fda-science',
    categoryLabel: 'FDA & Science',
    summary: 'Live FDA Adverse Event Reporting System (FAERS) counts for homicide, suicide, akathisia, psychosis, mania, and aggression.',
    keywords: ['fda', 'faers', 'statistics', 'lexapro', 'escitalopram', 'suicide', 'homicide', 'adverse events', 'charts']
  },
  {
    title: 'FDA Hearing Transcripts (1991 & 2004)',
    route: '/fda-hearing-transcript',
    category: 'fda-science',
    categoryLabel: 'FDA & Science',
    summary: 'FDA Psychopharmacologic Drugs Advisory Committee hearing transcripts addressing antidepressant-induced suicidality and violence.',
    keywords: ['fda', 'hearing', 'transcript', 'pdac', '1991', '2004', 'prozac', 'black box']
  },
  {
    title: 'FDA Detailed FOIA Reports & Pediatric Safety Review',
    route: '/fda-detailed-reports',
    category: 'fda-science',
    categoryLabel: 'FDA & Science',
    summary: 'FDA FOIA detailed narrative reports, Andrew Thibault case file, and Lexapro Pediatric Safety Review PDFs.',
    keywords: ['fda', 'foia', 'detailed reports', 'andrew thibault', 'pediatric safety review', 'lexapro', 'case id']
  },
  {
    title: 'FDA Hearing Videos — Public Testimony Archive',
    route: '/fda-hearing-videos',
    category: 'fda-science',
    categoryLabel: 'FDA & Science',
    summary: 'Recorded family and clinician testimony before the FDA Advisory Committee regarding SSRI-induced suicide and homicide.',
    keywords: ['fda', 'videos', 'testimony', 'tucker moneymaker', 'hearing', 'prozac', 'ssri']
  },
  {
    title: 'Peer-Reviewed Scientific Research Archive',
    route: '/scientific-research',
    category: 'fda-science',
    categoryLabel: 'FDA & Science',
    summary: 'Curated library of peer-reviewed medical studies by Healy, Breggin, Gøtzsche, Glenmullen, Eikelenboom, Lövheim, and Yassa with inline PDFs.',
    keywords: ['scientific research', 'studies', 'bmj', 'healy', 'breggin', 'gotzsche', 'glenmullen', 'plos one', 'cyp450', 'yassa', 'peer reviewed']
  },

  // Documentaries & Other Topics
  {
    title: 'BBC Panorama: A Prescription for Murder',
    route: '/prescription-for-murder',
    category: 'documentaries',
    categoryLabel: 'Documentary',
    summary: 'Full 58-minute BBC Panorama documentary by Shelley Jofre investigating SSRI psychosis, James Holmes, and UK MHRA paroxetine data.',
    keywords: ['bbc', 'panorama', 'prescription for murder', 'shelley jofre', 'vimeo', 'mhra', 'paroxetine', 'james holmes', 'katinka']
  },
  {
    title: 'Medicating Normal (Documentary)',
    route: '/medicating-normal',
    category: 'documentaries',
    categoryLabel: 'Documentary',
    summary: 'Feature documentary exploring the real-world harms of prescribed psychiatric medications and withdrawal.',
    keywords: ['medicating normal', 'documentary', 'film', 'psychiatric drugs', 'withdrawal']
  },
  {
    title: 'Documentary Interview',
    route: '/interview',
    category: 'documentaries',
    categoryLabel: 'Documentary',
    summary: 'Recorded interview discussing SSRI adverse neuropsychiatric reactions, akathisia, and wrongful convictions.',
    keywords: ['interview', 'video', 'youtube', 'documentary']
  },
  {
    title: 'Stories of SSRI Users (Compiled Archive PDF)',
    route: '/stories',
    category: 'documentaries',
    categoryLabel: 'Archive',
    summary: 'Compiled firsthand accounts and clinical reports of severe adverse reactions experienced by SSRI patients.',
    keywords: ['stories', 'ssri users', 'patient accounts', 'testimonials', 'pdf']
  },
  {
    title: 'Support the Legal Defense Fund (GoFundMe)',
    route: '/gofundme',
    category: 'litigation',
    categoryLabel: 'Support',
    summary: 'Information on supporting ongoing legal defense and public-awareness efforts.',
    keywords: ['gofundme', 'donate', 'support', 'legal defense']
  },
  {
    title: 'Leave a Comment',
    route: '/comments',
    category: 'litigation',
    categoryLabel: 'Community',
    summary: 'Submit public comments or feedback regarding wrongful SSRI convictions and medication safety.',
    keywords: ['comments', 'feedback', 'discussion']
  },

  // Patient Case Studies (Dedicated + All 16 /patients/:slug routes)
  {
    title: 'Katinka Blackford Newman — The Pill That Steals Lives',
    route: '/katinka-blackford-newman',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'Survivor of severe escitalopram-induced psychosis, author of The Pill That Steals Lives, with video interview and case PDF.',
    keywords: ['katinka blackford newman', 'escitalopram', 'lexapro', 'psychosis', 'survivor', 'book', 'uk']
  },
  {
    title: 'Marci Webber — Antidepressant Psychosis & Conditional Discharge',
    route: '/marci-webber',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'Case study of Marci Webber and comparative FAERS violence counts across prescribed psychiatric medications.',
    keywords: ['marci webber', 'psychosis', 'conditional discharge', 'faers', 'mad in america']
  },
  {
    title: 'London Gadd — Adolescent Fluoxetine (Prozac) & Bupropion Toxicity Dossier',
    route: '/london-gadd',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'Case of 12-year-old London Gadd in Michigan: AXIS forensic toxicology (bupropion 290 ng/mL, fluoxetine/norfluoxetine 222.9 ng/mL, zero illicit drugs), ED timeline, serotonin syndrome antidote, and MDHHS ECMO guidelines.',
    keywords: ['london gadd', 'prozac', 'fluoxetine', 'norfluoxetine', 'bupropion', 'wellbutrin', 'sertraline', 'zoloft', 'axis toxicology', 'cyproheptadine', 'serotonin syndrome', 'ecmo', 'mdhhs', 'memorial healthcare', 'pine rest', 'michigan', 'suicide', 'adolescent', 'pediatric']
  },
  {
    title: 'Elias Joubran — Lexapro / Escitalopram (Alabama, 2015)',
    route: '/patients/elias-joubran',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: '2015 Jacksonville, Alabama tragedy within 24 hours of generic Lexapro and Alabama Supreme Court opinion in Forest Laboratories v. Feheley.',
    keywords: ['elias joubran', 'sheila joubran', 'lexapro', 'escitalopram', 'feheley', 'alabama', 'forest laboratories']
  },
  {
    title: 'Shane Clancy — Citalopram Vignette, CYP450 DNA & Toxicology (Ireland, 2009)',
    route: '/patients/shane-clancy',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'Subject 20 clinical vignette, 574 mg overdose & akathisia timeline, CYP2D6*1/*2 DNA report, 3,100 ng/mL post-mortem toxicology, and open inquest verdict.',
    keywords: ['shane clancy', 'citalopram', 'celexa', 'cipramil', 'subject 20', 'dna', 'cyp2d6', 'toxicology', 'david healy', 'ireland', 'leonie fennell', 'akathisia']
  },
  {
    title: 'Laura Wenke — Psychiatric Medication & Involuntary State (California, 2011)',
    route: '/patients/laura-wenke',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: '2011 California case examining psychiatric medication-induced disinhibition and courtroom rejection of pharmacological defenses.',
    keywords: ['laura wenke', 'california', 'ssri', 'akathisia', 'psychosis']
  },
  {
    title: 'David Carmichael — Paxil / Paroxetine Acquittal (Ontario, 2004)',
    route: '/patients/david-carmichael',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'Canadian case involving Paxil (paroxetine) where court findings recognized medication-induced psychosis, plus sworn declaration PDF.',
    keywords: ['david carmichael', 'paxil', 'paroxetine', 'canada', 'ontario', 'psychosis', 'declaration']
  },
  {
    title: 'Christopher Pittman — Paxil to Zoloft Switch (South Carolina, 2001)',
    route: '/patients/christopher-pittman',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: '12-year-old switched abruptly from Paxil to Zoloft (sertraline); landmark involuntary intoxication trial and declaration PDF.',
    keywords: ['christopher pittman', 'zoloft', 'sertraline', 'paxil', 'paroxetine', 'south carolina', 'involuntary intoxication']
  },
  {
    title: 'Kurt Danysh — Prozac / Fluoxetine Sworn Declaration',
    route: '/patients/kurt-danysh',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'Federal court sworn declaration documenting acute Prozac (fluoxetine) adverse behavioral toxicity.',
    keywords: ['kurt danysh', 'prozac', 'fluoxetine', 'declaration', 'federal court']
  },
  {
    title: 'Leslie Demeniuk — Zoloft & Paxil Adverse Reaction (Florida, 2001)',
    route: '/patients/leslie-demeniuk',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: '2001 Florida case examining SSRI switching between Zoloft (sertraline) and Paxil (paroxetine), with sworn declaration PDF.',
    keywords: ['leslie demeniuk', 'zoloft', 'paxil', 'florida', 'declaration']
  },
  {
    title: 'Kevin Richardson — Prozac FDA Hearing Excerpt',
    route: '/patients/kevin-richardson',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'FDA hearing transcript exhibit and case summary involving Prozac (fluoxetine).',
    keywords: ['kevin richardson', 'prozac', 'fluoxetine', 'fda hearing']
  },
  {
    title: 'Jonathan Ramos — SSRI Post-Conviction Petition (California)',
    route: '/patients/jonathan-ramos',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'California post-conviction petition examining SSRI adverse neuropsychiatric effects, with full petition PDF.',
    keywords: ['jonathan ramos', 'california', 'petition', 'ssri']
  },
  {
    title: 'David Crespi — Prozac Psychosis & 911 Transcript (North Carolina, 2006)',
    route: '/patients/david-crespi',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: '2006 North Carolina case after starting Prozac with sleep medications, including 911 call transcript and sworn declaration PDF.',
    keywords: ['david crespi', 'prozac', 'fluoxetine', 'ambien', '911 transcript', 'north carolina', 'psychosis']
  },
  {
    title: 'Adam Lanza — Reported Celexa / Lexapro Case Summary (2012)',
    route: '/patients/adam-lanza',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'Review of reported citalopram / escitalopram prescribing history and pediatric psychiatric medication risks.',
    keywords: ['adam lanza', 'celexa', 'citalopram', 'lexapro', 'newtown', 'connecticut']
  },
  {
    title: 'Lindsay Clancy — SSRI Polypharmacy Case (Massachusetts, 2023)',
    route: '/patients/lindsay-clancy',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'January 2023 Duxbury, Massachusetts tragedy following rapid prescribing of Prozac, Zoloft, and polypharmacy regimen.',
    keywords: ['lindsay clancy', 'prozac', 'zoloft', 'polypharmacy', 'duxbury', 'massachusetts', 'akathisia']
  },
  {
    title: 'Andrea Yates — Effexor & Prozac Case Study (Texas, 2001)',
    route: '/patients/andrea-yates',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: '2001 Houston, Texas case examining high-dose Effexor (venlafaxine), Prozac, and postpartum medication instability.',
    keywords: ['andrea yates', 'effexor', 'venlafaxine', 'prozac', 'texas', 'psychosis']
  },
  {
    title: 'Carolyn Jacobs — Adverse Neuropsychiatric Reaction Summary',
    route: '/patients/carolyn-jacobs',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: 'Case summary of SSRI adverse reaction claims and symptom comparison.',
    keywords: ['carolyn jacobs', 'ssri', 'adverse reaction', 'tremor']
  },
  {
    title: 'James Holmes — Zoloft & Klonopin Case (Aurora, Colorado, 2012)',
    route: '/patients/james-holmes',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: '2012 Aurora, Colorado case investigated by BBC Panorama examining Zoloft (sertraline) escalation and behavioral toxicity.',
    keywords: ['james holmes', 'zoloft', 'sertraline', 'klonopin', 'aurora', 'colorado', 'panorama']
  },
  {
    title: 'Jason Hoffman — Celexa & Effexor Case (El Cajon, California, 2001)',
    route: '/patients/jason-hoffman',
    category: 'patients',
    categoryLabel: 'Patient Case',
    summary: '2001 El Cajon, California case involving prescribed Celexa (citalopram) and Effexor (venlafaxine).',
    keywords: ['jason hoffman', 'celexa', 'citalopram', 'effexor', 'venlafaxine', 'el cajon', 'california']
  }
];
