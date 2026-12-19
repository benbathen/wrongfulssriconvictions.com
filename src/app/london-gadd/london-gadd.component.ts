import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { FaersServiceService } from '../faers-service.service';
import { PdfReaderComponent } from '../shared/pdf-reader.component';

type ExhibitKey = 'toxicology' | 'cyproheptadine' | 'mdhhs';

interface ToxicologyRow {
  readonly analyte: string;
  readonly category: string;
  readonly result: string;
  readonly quantitative: string;
  readonly referenceRange: string;
  readonly significance: string;
  readonly status: 'critical' | 'positive' | 'benign' | 'negative';
}

interface ClinicalTimelineRow {
  readonly time: string;
  readonly stage: string;
  readonly clinicalFindings: string;
  readonly interventionsAndGaps: string;
  readonly severity: 'baseline' | 'warning' | 'critical';
}

interface ForensicMetric {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
  readonly tone: 'crimson' | 'navy' | 'steel' | 'slate';
}

@Component({
  selector: 'london-gadd',
  imports: [RouterModule, MatIconModule, PdfReaderComponent],
  templateUrl: './london-gadd.component.html',
  styleUrls: ['./london-gadd.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LondonGaddComponent implements OnInit {
  private readonly faersService = inject(FaersServiceService);

  readonly count = signal<number>(0);
  readonly activeExhibit = signal<ExhibitKey>('toxicology');

  readonly forensicMetrics: readonly ForensicMetric[] = [
    {
      label: 'Certified Cause of Death',
      value: 'Toxic effects of bupropion',
      detail: 'State of Michigan Death Certificate · Case #A24-381 · Aug 1, 2024 (02:39)',
      tone: 'crimson',
    },
    {
      label: 'Hospital Blood Bupropion (22:34)',
      value: '290 ng/mL',
      detail: '14.5×–29× therapeutic range (10–20 ng/mL) ~2 hrs post-ingestion, before XL peak',
      tone: 'crimson',
    },
    {
      label: 'Active SSRI Blood Load',
      value: '222.9 ng/mL',
      detail: 'Fluoxetine 69.9 ng/mL + Norfluoxetine 153 ng/mL · 3 weeks on Prozac',
      tone: 'navy',
    },
    {
      label: 'Alcohol & Illicit Drugs',
      value: 'All Negative',
      detail: 'Zero ethanol, opioids, amphetamines, cocaine, cannabinoids, or PCP',
      tone: 'steel',
    },
  ];

  readonly toxicologyRows: readonly ToxicologyRow[] = [
    {
      analyte: 'Bupropion (Wellbutrin XL)',
      category: 'Antidepressant (NDRI)',
      result: 'POSITIVE',
      quantitative: '290 ng/mL',
      referenceRange: '10–20 ng/mL (RL: 25)',
      significance:
        '14.5× to 29× therapeutic in early hospital draw (~2 hrs post-ingestion), hours before delayed extended-release absorption peaked at cardiac arrest.',
      status: 'critical',
    },
    {
      analyte: 'Fluoxetine (Prozac)',
      category: 'Antidepressant (SSRI)',
      result: 'POSITIVE',
      quantitative: '69.9 ng/mL',
      referenceRange: '120–500 ng/mL (RL: 20)',
      significance:
        'Confirms active prescribed SSRI in circulation following July 10, 2024 Pine Rest initiation.',
      status: 'positive',
    },
    {
      analyte: 'Norfluoxetine',
      category: 'Active Fluoxetine Metabolite',
      result: 'POSITIVE',
      quantitative: '153 ng/mL',
      referenceRange: 'RL: 20 ng/mL',
      significance:
        'Long half-life (4–16 days); combined fluoxetine + norfluoxetine of 222.9 ng/mL proves sustained systemic SSRI exposure and active CYP2D6 inhibition.',
      status: 'positive',
    },
    {
      analyte: 'Salicylic Acid (Aspirin)',
      category: 'Analgesic (OTC)',
      result: 'Qualitative POSITIVE',
      quantitative: '19.1 mg/dL (ED serum)',
      referenceRange: 'Lethal > 60 mg/dL',
      significance:
        'Sub-therapeutic, non-lethal level consistent with reported ingestion of 18 low-dose 81 mg aspirin tablets; ruled out as cause of death.',
      status: 'benign',
    },
    {
      analyte: 'Acetaminophen & Caffeine',
      category: 'OTC Analgesic / Dietary',
      result: 'Acetaminophen < 5.0 / Caffeine Qual. +',
      quantitative: '< 5.0 mcg/mL (ED serum)',
      referenceRange: 'Non-toxic',
      significance:
        'Acetaminophen strictly non-toxic; trace unconfirmed dietary caffeine only.',
      status: 'benign',
    },
    {
      analyte: 'Volatiles (Ethanol, Methanol, Acetone, Isopropanol)',
      category: 'Alcohols & Solvents',
      result: 'NEGATIVE',
      quantitative: 'Ethanol < 10.0 mg/dL',
      referenceRange: 'None detected',
      significance:
        'Completely rules out alcohol or solvent intoxication in hospital blood and ED toxicology.',
      status: 'negative',
    },
    {
      analyte: 'Opioids, Amphetamines, Cocaine, Cannabinoids, PCP, Barbiturates, Antipsychotics',
      category: 'Comprehensive Blood (22:34) & Urine (08/01 09:30)',
      result: 'ALL NEGATIVE',
      quantitative: 'None detected',
      referenceRange: 'None detected',
      significance:
        'Confirms zero illicit, street, or unprescribed recreational drug involvement. Prescription psychiatric medications were the sole toxic agents.',
      status: 'negative',
    },
  ];

  readonly clinicalTimeline: readonly ClinicalTimelineRow[] = [
    {
      time: '07/31 ~20:30–21:00',
      stage: 'Pre-Hospital Ingestion',
      clinicalFindings:
        'Ingested up to 90 tablets of extended-release 300 mg bupropion (Wellbutrin XL; up to 27,000 mg), 18 tablets of 81 mg aspirin, and leftover azithromycin/penicillin; developed severe abdominal pain and confessed to her mother.',
      interventionsAndGaps:
        'Mother immediately drove London to Owosso Memorial Healthcare Emergency Department.',
      severity: 'warning',
    },
    {
      time: '07/31 22:13–22:18',
      stage: 'ED Arrival & Triage',
      clinicalFindings:
        'Awake, alert (GCS 15), cooperative; documented as "very anxious appearing, tremulous" with nausea/vomiting, chest pressure, and dyspnea. HR 134 bpm (sinus tachycardia), BP 128/83, Temp 98.8°F, SpO2 99%.',
      interventionsAndGaps:
        'Home safety screen recorded "Feels safe at home: Yes." However, electronic chart logged "No Known Home Medications (Confirmed 04/26/24)" despite HPI noting July 10–16 Pine Rest admission and Prozac start.',
      severity: 'warning',
    },
    {
      time: '07/31 22:23',
      stage: 'SAFE-T / Columbia Suicide Screen',
      clinicalFindings:
        'Total Score 21 ("Very Severe — 34× risk of suicide"). Documented intrusive suicidal thoughts "Many times each day," lasting "1–4 hours," and "Unable to control thought."',
      interventionsAndGaps:
        'Clinical profile mirrors acute, compulsive SSRI-emergent suicidality during the FDA-warned initial 3-week window after starting fluoxetine.',
      severity: 'warning',
    },
    {
      time: '07/31 22:29–22:34',
      stage: 'Initial EKG #1, Labs & Forensics Draw',
      clinicalFindings:
        'EKG #1: Sinus tachycardia (HR 136), normal QRS (78 ms), QTc 417 ms. Labs: Salicylate 19.1 mg/dL (non-lethal), Acetaminophen <5.0, Ethanol <10.0, CO2 19, Anion Gap 18.4. Chest X-ray (22:58) clear.',
      interventionsAndGaps:
        'Hospital blood specimen #41200718 drawn at 22:34—later quantified by AXIS at 290 ng/mL bupropion, 69.9 ng/mL fluoxetine, and 153 ng/mL norfluoxetine.',
      severity: 'baseline',
    },
    {
      time: '07/31 22:50–22:54',
      stage: 'Poison Control Warning & IV Meds',
      clinicalFindings:
        'Staff logged Dr. Sarah Gauthier notified of Poison Control guidance: "transfer to pediatric hospital for 24 hour minimum observation, risk of delayed seizures and cardiovascular collapse from Bupropion."',
      interventionsAndGaps:
        'NO activated charcoal, gastric decontamination, whole-bowel irrigation, lipid emulsion, or cyproheptadine administered while GCS 15. Given 1 L NS, lorazepam 0.5 mg IV, and ondansetron 4 mg IV (a serotonergic agent; MAR flagged "Conflicts Found by PHA BKG").',
      severity: 'critical',
    },
    {
      time: '07/31 23:11–23:13',
      stage: 'Escalating Autonomic Toxicity',
      clinicalFindings:
        'Tachycardia climbed rapidly from 134 bpm to 146 bpm and then 160 bpm (RR 26)—classic escalating sympathomimetic and serotonergic autonomic instability.',
      interventionsAndGaps:
        'Transfer initially arranged with Sparrow Hospital PICU (Lansing), which MDHHS capacity tables confirm has NO Pediatric ECMO capability.',
      severity: 'warning',
    },
    {
      time: '08/01 00:30–00:53',
      stage: 'Status Epilepticus & Intubation',
      clinicalFindings:
        'Generalized tonic-clonic seizures erupted at 00:30, persisting despite escalating anticonvulsant therapy.',
      interventionsAndGaps:
        'Lorazepam 0.5 mg IV (00:32), 2 mg IV (00:34), midazolam 2 mg IM (00:41), levetiracetam 1,500 mg IV (00:53); intubated 00:48 (etomidate + succinylcholine); propofol drip 00:50. MAR again flagged PHA BKG conflicts.',
      severity: 'critical',
    },
    {
      time: '08/01 01:10–01:29',
      stage: 'V-Tach Cardiac Arrest & EKG #2',
      clinicalFindings:
        'Pulseless ventricular tachycardia arrest at 01:10. Brief ROSC at 01:19. EKG #2 (01:29) showed frequent multiform ectopic ventricular beats and QRS widening to 96 ms.',
      interventionsAndGaps:
        'CPR, defibrillation, epinephrine, sodium bicarbonate, amiodarone 150 mg + infusion, magnesium 2 g, and Levophed drip initiated.',
      severity: 'critical',
    },
    {
      time: '08/01 01:37–01:47',
      stage: 'Asystole / PEA & Severe Cardiotoxicity (EKG #3)',
      clinicalFindings:
        'Asystole → PEA; ROSC 01:45. Chest X-ray (01:41) showed new extensive bilateral upper-lung airspace opacities. EKG #3 (01:47) showed bifascicular block (RBBB + left axis) with QRS widened to 148 ms and PR 272 ms—hallmark bupropion cardiotoxicity.',
      interventionsAndGaps:
        'Sparrow determined London was too unstable and might require ECMO. Late call placed to U of M C.S. Mott Children\'s Hospital (Ann Arbor), which accepted transfer but was "unsure if they could offer ECMO."',
      severity: 'critical',
    },
    {
      time: '08/01 02:03–02:39',
      stage: 'Refractory Arrest & Pronouncement',
      clinicalFindings:
        'Recurrent asystole/V-tach/PEA. Arterial blood gas at 02:29 confirmed severe acidosis and hypoxemia (pH 7.28, PO2 40 mmHg, O2 Sat 66%, BE -4.7).',
      interventionsAndGaps:
        'Parents brought to bedside; resuscitation ceased and death pronounced at 02:39 a.m. Post-mortem femoral/subclavian blood tubes were never tested by AXIS.',
      severity: 'critical',
    },
  ];

  ngOnInit(): void {
    this.faersService.loadProzacSuicideCount().subscribe((count) => {
      this.count.set(count);
    });
  }

  selectExhibit(key: ExhibitKey): void {
    this.activeExhibit.set(key);
  }
}
