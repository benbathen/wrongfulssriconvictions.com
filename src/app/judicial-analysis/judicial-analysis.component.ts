import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FaersServiceService } from '../faers-service.service';
import { forkJoin } from 'rxjs';

interface PersonCard {
  id: string;
  name: string;
  role: string;
  courtOrOffice: string;
  photo: string;
}

interface ContentSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

/**
 * Public-facing breakdown of how the appellate and federal
 * opinions in People v. Bathen / Bathen v. Allison misstate
 * the record and rely on outdated assumptions about SSRIs.
 *
 * NOTE: Update the `photo` paths below to match actual filenames
 * under src/assets/images in your project.
 */
@Component({
  selector: 'app-judicial-analysis',
  imports: [CommonModule, RouterLink],
  templateUrl: './judicial-analysis.component.html',
  styleUrls: ['./judicial-analysis.component.sass'],
})
export class JudicialAnalysisComponent implements OnInit {
  // FAERS post-ruling counts for SSRI-related homicide and suicide
  countsAfter = {
    superior: { homicide: 0, suicide: 0 },
    appeal: { homicide: 0, suicide: 0 },
    federal: { homicide: 0, suicide: 0 },
  };

  // Ruling dates (YYYYMMDD) for filtering openFDA receivedate
  private rulingDates = {
    superior: '20180619', // sentencing date referenced
    appeal: '20191004',   // Court of Appeal opinion date
    federal: '20211005',  // Judge Anello decision date
  };
  judgesAndProsecutors: PersonCard[] = [
    {
      id: 'anello',
      name: 'Judge Michael M. Anello',
      role: 'United States District Judge',
      courtOrOffice: 'Southern District of California',
      photo: 'assets/images/Judge_Anello.jpg',
    },
    {
      id: 'walsh',
      name: 'Judge Walsh',
      role: 'Trial Judge',
      courtOrOffice: 'San Diego County Superior Court',
      photo: 'assets/images/judge_timothy_walsh.jpg',
    },
    {
      id: 'benke',
      name: 'Justice Benke',
      role: 'Acting Presiding Justice',
      courtOrOffice: 'California Court of Appeal, Fourth District',
      photo: 'assets/images/benke.jpg',
    },
    {
      id: 'huffman',
      name: 'Justice Huffman',
      role: 'Associate Justice',
      courtOrOffice: 'California Court of Appeal, Fourth District',
      photo: 'assets/images/Richard-Huffman.jpg',
    },
    {
      id: 'aaron',
      name: 'Justice Aaron',
      role: 'Associate Justice',
      courtOrOffice: 'California Court of Appeal, Fourth District',
      photo: 'assets/images/Cynthia-Aaron.jpg',
    },
    {
      id: 'trial-prosecutor',
      name: 'Lead Trial Prosecutor',
      role: 'Deputy District Attorney',
      courtOrOffice: 'San Diego County District Attorney’s Office',
      photo: 'assets/images/special_duties_of_a_prosecutor.jpg',
    },
    {
      id: 'appeal-prosecutor',
      name: 'Deputy Attorney General',
      role: 'Appellate & Habeas Counsel',
      courtOrOffice: 'California Department of Justice',
      photo: 'assets/images/AG_Rob_Bonta_official.jpg',
    },
  ];

  sections: ContentSection[] = [
    {
      id: 'what-the-opinions-say',
      title: 'What the opinions claim happened',
      paragraphs: [
        'On paper, the appellate and federal opinions frame this case in a very simple way. They say Benjamin was a college-educated programmer who chose to keep taking Lexapro even though he knew antidepressants had bothered him in the past. They say he knew, or should have known, that the medication could affect his behavior, so any bad outcome was basically his fault.',
        'The opinions also say his trial lawyer had “no reason” to investigate a medication-based defense. Because Benjamin did not walk into court using technical language like “akathisia” or “involuntary intoxication,” the courts treat it as if the issue never really existed.',
        'Finally, the rulings suggest that the scientific evidence submitted on habeas — pharmacogenetic testing, medical literature, and letters from doctors — was little more than printouts from websites, not the kind of serious proof that would justify reopening a conviction.',
      ],
    },
    {
      id: 'how-the-record-actually-looks',
      title: 'How the actual record looks when you read it',
      paragraphs: [
        'When you read the transcripts, emails, and medical records together, a very different picture appears. Benjamin was not a calm, rational patient choosing between options from an informed place. He was a person in crisis, on a powerful SSRI, whose thinking and behavior were changing in ways he did not fully understand.',
      ],
      bullets: [
        'He was prescribed Lexapro by a doctor and told it would help with depression and anxiety. At the time, he was not warned in plain language that the drug could cause intense agitation, violent thoughts, or loss of control in a small but real percentage of patients.',
        'Friends, co-workers, and family described his behavior on Lexapro as strange, sped-up, and out of character, but those observations were never turned into a focused medical investigation by the defense.',
        'The treating psychologist’s telephonic sessions across state lines, and her role in both treatment and the criminal case, created conflicts that the opinions largely gloss over.',
        'When Benjamin told the court-appointed evaluator that Lexapro “helped,” he was doing what many medication-injured patients do: trying to sound compliant and functional, even while something is going very wrong internally.',
      ],
    },
    {
      id: 'misrepresentations',
      title: 'Where the rulings misrepresent or oversimplify the evidence',
      paragraphs: [
        'The written opinions repeatedly take pieces of Benjamin’s story out of context and use them against him. Here are a few examples explained in everyday language:',
      ],
      bullets: [
        'They treat his confusion and distress on Lexapro as proof that he “knew” what the drug could do. In reality, being overwhelmed and frightened by side effects is not the same thing as understanding the full legal and medical consequences.',
        'They assume that, because he once saw a warning label mentioning aggression and suicidality, he should have predicted that the same drug might push him into the extreme mental state behind the criminal charges.',
        'They say his lawyer had no reason to investigate a medication-based defense, even though counsel knew Benjamin was on an SSRI, had a long treatment history, and was now accused of bizarre, out-of-character speech.',
        'They describe serious expert evidence as if it were just random “Internet printouts,” even though it included a formal DNA metabolism report and peer-reviewed research on antidepressant-induced agitation and violence.',
      ],
    },
    {
      id: 'science-obsolete',
      title: 'Why these rulings are scientifically out of date on SSRIs',
      paragraphs: [
        'When these opinions were written, the courts treated SSRI-induced violence and suicidality as a fringe idea. Today, that position is no longer defensible. For years, antidepressant labels have warned about new or worsening agitation, hostility, and suicidal thinking. Large clinical trials and post-marketing safety databases have documented serious behavioral changes, including aggression and self-harm, in a subset of patients.',
        'None of this means SSRIs are always harmful or that they never help anyone. It does mean that, in a case like Benjamin’s, judges cannot fairly pretend the risk is imaginary. A modern, science-literate court would at least recognize that a gene-drug interaction, a known side-effect profile, and a documented change in behavior are enough to justify a real hearing and testimony from independent experts.',
        'By brushing off the SSRI evidence as unimportant, the opinions lock the justice system into an older, less informed view of these drugs — one that many doctors, regulators, and researchers have already moved beyond.',
      ],
    },
    {
      id: 'what-akathisia-is',
      title: 'What akathisia is and why it matters here',
      paragraphs: [
        'A key concept in this case is akathisia. Akathisia is a severe, drug-induced state of inner restlessness. People describe it as feeling like they want to crawl out of their own skin. It can come with pacing, agitation, racing thoughts, intense anxiety, or sudden violent or suicidal impulses that feel alien to the person’s normal character.',
        'Akathisia is not simply “being upset” or “having a bad day.” It is a recognized medical phenomenon associated with many psychiatric medications, including SSRIs. It can appear or worsen when doses are started, increased, or sometimes even reduced.',
        'Benjamin’s friends, co-workers, and family described changes that match this pattern: pacing, agitation, abnormal movements, disturbed sleep, and explosive language far beyond his baseline personality. Instead of treating these as possible signs of medication-induced akathisia, the courts treated them as if they were just proof of his bad choices.',
      ],
    },
    {
      id: 'why-this-matters',
      title: 'Why this matters beyond one person',
      paragraphs: [
        'This is not just about one conviction. When courts misread the science on antidepressants, they send a message to everyone else caught in the same trap: if a prescribed drug pushes you into a dangerous mental state, the legal system will ignore it and treat everything as your personal moral failure.',
        'That approach protects outdated assumptions, not people. It punishes patients for trusting their doctors and for not having the vocabulary to explain what is happening to them in the middle of a drug-induced crisis.',
        'A fair system would not guarantee a particular outcome in Benjamin Bathen’s case. But it would at least acknowledge that the combination of SSRI treatment, akathisia-like symptoms, and a pharmacogenetic vulnerability is serious enough to deserve open-minded review, not a quick dismissal on technicalities.',
      ],
    },
  ];

  constructor(private faers: FaersServiceService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadFaersPostRulingCounts();
  }

  private loadFaersPostRulingCounts(): void {
    const reactions = ['Homicide', 'Completed suicide'];
    const end = this.formatToday();

    const mkFilter = (start: string) => `receivedate:[${start} TO ${end}]`;

    const drugs = ['fluoxetine','paroxetine','citalopram','escitalopram','fluvoxamine','sertraline','venlafaxine','duloxetine'];

    const aggregateCounts = (start: string) => {
      const filter = mkFilter(start);
      // Query each SSRI/SNRI and sum counts for target reactions
      const streams = drugs.map(drug => this.faers.getCountsForReactions(reactions, drug, filter));
      return forkJoin(streams);
    };

    aggregateCounts(this.rulingDates.superior).subscribe(arr => {
      const summed = this.sumCounts(arr, reactions);
      this.countsAfter.superior.homicide = summed['Homicide'] || 0;
      this.countsAfter.superior.suicide = summed['Completed suicide'] || 0;
      this.cdr.markForCheck();
    });

    aggregateCounts(this.rulingDates.appeal).subscribe(arr => {
      const summed = this.sumCounts(arr, reactions);
      this.countsAfter.appeal.homicide = summed['Homicide'] || 0;
      this.countsAfter.appeal.suicide = summed['Completed suicide'] || 0;
      this.cdr.markForCheck();
    });

    aggregateCounts(this.rulingDates.federal).subscribe(arr => {
      const summed = this.sumCounts(arr, reactions);
      this.countsAfter.federal.homicide = summed['Homicide'] || 0;
      this.countsAfter.federal.suicide = summed['Completed suicide'] || 0;
      this.cdr.markForCheck();
    });
  }

  private sumCounts(arr: Array<Record<string, number | undefined>>, reactions: string[]): Record<string, number> {
    const out: Record<string, number> = {};
    reactions.forEach(r => out[r] = 0);
    arr.forEach(map => {
      reactions.forEach(r => {
        const v = map[r];
        if (typeof v === 'number') out[r] += v;
      });
    });
    return out;
  }

  private formatToday(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${y}${m}${day}`;
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (!img) return;
    img.src = 'assets/images/Angry_Judge.jpg';
    img.alt = 'Photo not available';
  }
}
