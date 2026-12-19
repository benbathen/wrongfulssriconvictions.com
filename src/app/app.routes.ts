import { Routes } from '@angular/router';

export const routes: Routes = [
  // Canonical homepage
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./introduction/introduction.component').then((m) => m.IntroductionComponent)
  },

  // Litigation
  {
    path: 'ssris-illegal',
    loadComponent: () =>
      import('./ssris-illegal/ssris-illegal.component').then((m) => m.SsrisIllegalComponent)
  },
  {
    path: 'law',
    loadComponent: () => import('./law/law.component').then((m) => m.LawComponent)
  },
  {
    path: 'immediate',
    loadComponent: () =>
      import('./immediate/immediate.component').then((m) => m.ImmediateComponent)
  },
  {
    path: 'transcript',
    loadComponent: () =>
      import('./transcript/transcript.component').then((m) => m.TranscriptComponent)
  },
  {
    path: 'state-habeas-petition',
    loadComponent: () =>
      import('./state-habeas-petition/state-habeas-petition.component').then(
        (m) => m.StateHabeasPetitionComponent
      )
  },
  {
    path: 'results',
    loadComponent: () => import('./results/results.component').then((m) => m.ResultsComponent)
  },
  {
    path: 'judicial-analysis',
    loadComponent: () =>
      import('./judicial-analysis/judicial-analysis.component').then(
        (m) => m.JudicialAnalysisComponent
      )
  },

  // Evidence of Innocence
  {
    path: 'web-poll',
    loadComponent: () => import('./web-poll/web-poll.component').then((m) => m.WebPollComponent)
  },
  {
    path: 'dna-evidence',
    loadComponent: () =>
      import('./dna-evidence/dna-evidence.component').then((m) => m.DnaEvidenceComponent)
  },
  {
    path: 'timeline',
    loadComponent: () => import('./timeline/timeline.component').then((m) => m.TimelineComponent)
  },
  {
    path: 'false-testimony',
    loadComponent: () =>
      import('./false-testimony/false-testimony.component').then((m) => m.FalseTestimonyComponent)
  },
  {
    path: 'frim',
    loadComponent: () => import('./frim/frim.component').then((m) => m.FrimComponent)
  },
  {
    path: 'judicial-misconduct',
    loadComponent: () =>
      import('./judicial-misconduct/judicial-misconduct.component').then(
        (m) => m.JudicialMisconductComponent
      )
  },
  {
    path: 'carolyn-jacobs',
    loadComponent: () =>
      import('./carolyn-jacobs/carolyn-jacobs.component').then((m) => m.CarolynJacobsComponent)
  },

  // Involuntary Movements
  {
    path: 'akathisia',
    loadComponent: () =>
      import('./akathisia/akathisia.component').then((m) => m.AkathisiaComponent)
  },
  {
    path: 'tardive-dyskinesia',
    loadComponent: () =>
      import('./tardive-dyskenisia/tardive-dyskenisia.component').then(
        (m) => m.TardiveDyskenisiaComponent
      )
  },
  {
    path: 'medically-induced-tremor',
    loadComponent: () =>
      import('./medically-induced-tremor/medically-induced-tremor.component').then(
        (m) => m.MedicallyInducedTremorComponent
      )
  },

  // FDA
  {
    path: 'fda-statistics',
    loadComponent: () =>
      import('./fda-statistics/fda-statistics.component').then((m) => m.FdaStatisticsComponent)
  },
  {
    path: 'fda-hearing-transcript',
    loadComponent: () =>
      import('./fda-hearing-transcripts/fda-hearing-transcripts.component').then(
        (m) => m.FdaHearingTranscriptsComponent
      )
  },
  {
    path: 'fda-detailed-reports',
    loadComponent: () =>
      import('./fda-detailed-reports/fda-detailed-reports.component').then(
        (m) => m.FdaDetailedReportsComponent
      )
  },
  {
    path: 'fda-hearing-videos',
    loadComponent: () =>
      import('./fda-hearing-videos/fda-hearing-videos.component').then(
        (m) => m.FdaHearingVideosComponent
      )
  },

  // Patients (dedicated indexable routes for every individual case study)
  {
    path: 'katinka-blackford-newman',
    loadComponent: () =>
      import('./katinka-blackford-newman/katinka-blackford-newman.component').then(
        (m) => m.KatinkaBlackfordNewmanComponent
      )
  },
  {
    path: 'marci-webber',
    loadComponent: () =>
      import('./marci-webber/marci-webber.component').then((m) => m.MarciWebberComponent)
  },
  {
    path: 'london-gadd',
    loadComponent: () =>
      import('./london-gadd/london-gadd.component').then((m) => m.LondonGaddComponent)
  },
  {
    path: 'patients/:slug',
    loadComponent: () =>
      import('./other-patients/other-patients.component').then((m) => m.OtherPatientsComponent)
  },
  {
    path: 'other-patients',
    loadComponent: () =>
      import('./other-patients/other-patients.component').then((m) => m.OtherPatientsComponent)
  },

  // Documentaries
  {
    path: 'medicating-normal',
    loadComponent: () =>
      import('./medicating-normal/medicating-normal.component').then(
        (m) => m.MedicatingNormalComponent
      )
  },
  {
    path: 'prescription-for-murder',
    loadComponent: () =>
      import('./prescription-for-murder/prescription-for-murder.component').then(
        (m) => m.PrescriptionForMurderComponent
      )
  },
  {
    path: 'interview',
    loadComponent: () =>
      import('./interview/interview.component').then((m) => m.InterviewComponent)
  },

  // Other Topics
  {
    path: 'scientific-research',
    loadComponent: () =>
      import('./scientific-research/scientific-research.component').then(
        (m) => m.ScientificResearchComponent
      )
  },
  {
    path: 'gofundme',
    loadComponent: () => import('./gofundme/gofundme.component').then((m) => m.GofundmeComponent)
  },
  {
    path: 'contact',
    loadComponent: () => import('./contact/contact.component').then((m) => m.ContactComponent)
  },
  {
    path: 'forrest',
    loadComponent: () => import('./forrest/forrest.component').then((m) => m.ForrestComponent)
  },
  {
    path: 'rob-bonta',
    loadComponent: () => import('./rob-bonta/rob-bonta.component').then((m) => m.RobBontaComponent)
  },
  {
    path: 'stories',
    loadComponent: () => import('./stories/stories.component').then((m) => m.StoriesComponent)
  },
  {
    path: 'us-vs-forest',
    loadComponent: () =>
      import('./us-vs-forest/us-vs-forest.component').then((m) => m.UsVsForestComponent)
  },
  {
    path: 'comments',
    loadComponent: () => import('./comments/comments.component').then((m) => m.CommentsComponent)
  },

  // Backward-compatible redirects for legacy underscore, misspelled, and duplicate URLs
  { path: 'introduction', redirectTo: '', pathMatch: 'full' },
  { path: 'wrongful_convictions', redirectTo: '', pathMatch: 'full' },
  { path: 'dna_evidence', redirectTo: 'dna-evidence', pathMatch: 'full' },
  { path: 'dnaevidence', redirectTo: 'dna-evidence', pathMatch: 'full' },
  { path: 'false_testimony', redirectTo: 'false-testimony', pathMatch: 'full' },
  { path: 'tardive-dyskenisia', redirectTo: 'tardive-dyskinesia', pathMatch: 'full' },
  { path: 'medically_induced_tremor', redirectTo: 'medically-induced-tremor', pathMatch: 'full' },
  { path: 'medicating_normal', redirectTo: 'medicating-normal', pathMatch: 'full' },
  { path: 'marci_webber', redirectTo: 'marci-webber', pathMatch: 'full' },
  { path: 'prescription_for_murder', redirectTo: 'prescription-for-murder', pathMatch: 'full' },
  { path: 'usvsforest', redirectTo: 'us-vs-forest', pathMatch: 'full' },

  { path: '**', redirectTo: '' }
];
