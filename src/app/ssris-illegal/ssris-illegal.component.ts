import { Component, OnInit, AfterViewInit, ElementRef } from '@angular/core';

@Component({
  selector: 'app-ssris-illegal',
  templateUrl: './ssris-illegal.component.html',
  styleUrls: ['./ssris-illegal.component.sass']
})
export class SsrisIllegalComponent implements OnInit, AfterViewInit {

  constructor(private el: ElementRef) { }

  // Footnotes HTML rendered via [innerHTML] to avoid parsing issues in the template
  public ssrisFootnotes: string = `
<p><b>Footnotes:</b></p>
<ol start=1 type=1>
<li class=MsoNormal id="fn1">Tarang Sharma et al., <i>Suicidality and aggression during antidepressant treatment:
systematic review and meta-analyses based on clinical study reports</i>, <b>BMJ</b> 2016;352:i65 <a target="_blank" rel="noopener" href="https://www.mdedge.com/pediatricnews/article/106100/depression/antidepressant-use-children-adolescents-may-double#:~:text=an%20association%20with%20aggressive%20behavior,2.95">[20]</a>
<a target="_blank" rel="noopener" href="https://www.mdedge.com/pediatricnews/article/106100/depression/antidepressant-use-children-adolescents-may-double#:~:text=When%20they%20separated%20the%20adult,5.04">[16]</a>. <a class="fn-back" href="#ref1">↩</a></li>
<li class=MsoNormal id="fn2">Peter C. Gøtzsche, <i>Deadly Psychiatry and Organised Denial</i> (2015), at 100-104
(discussing doubling of suicide attempts in antidepressant trials). <a class="fn-back" href="#ref2">↩</a></li>
<li class=MsoNormal id="fn3"><b>Tobin v. SmithKline Beecham Pharm.</b>, 164 F. Supp. 2d 1278 (D. Wyo. 2001)
(upholding jury verdict that Paxil caused homicide/suicide) <a target="_blank" rel="noopener" href="https://law.justia.com/cases/federal/district-courts/FSupp2/164/1278/2459767/#:~:text=by%20the%20jury%2C%20was%20of,%28See%20Trial">[34]</a>. <a class="fn-back" href="#ref3">↩</a></li>
<li class=MsoNormal id="fn4"><b>Regina v. Hawkins</b>, [2001] New South Wales Supreme Court (Australia) (finding
sertraline induced strangulation of defendant’s wife) <a target="_blank" rel="noopener" href="https://www.theguardian.com/uk/2001/may/26/sarahboseley#:~:text=Hawkins%27%20actions%20were%20totally%20out,of%20character">[41]</a>
<a target="_blank" rel="noopener" href="https://www.theguardian.com/uk/2001/may/26/sarahboseley#:~:text=,said%20Judge%20Barry%20O%27Keefe">[42]</a>. <a class="fn-back" href="#ref4">↩</a></li>
<li class=MsoNormal id="fn5">Leonie Fennell testimony, <i>East Wicklow Coroner’s Court</i> (2010) (inquest of Shane
Clancy) <a target="_blank" rel="noopener" href="https://www.irishtimes.com/news/anti-depressants-to-blame-for-death-mother-says-1.652622#:~:text=%E2%80%9Csomewhat%20surprised%E2%80%9D%20he%20had%20been,as%20Citalopram%20can%20be%20dangerous">[55]</a>
<a target="_blank" rel="noopener" href="https://www.irishtimes.com/news/anti-depressants-to-blame-for-death-mother-says-1.652622#:~:text=Irish,have%20been%20prescribed%20another%20course">[56]</a>. <a class="fn-back" href="#ref5">↩</a></li>
<li class=MsoNormal id="fn6">Kim Witczak (FDA Advocacy Testimony, 2004): Statement to FDA regarding brother’s suicide
on Lexapro<a
>[76]. <a class="fn-back" href="#ref6">↩</a></li>
<li class=MsoNormal id="fn7">Moncrieff et al., <i>The serotonin theory of depression: a systematic umbrella
review</i>, <b>Mol. Psychiatry</b> (2022) (finding no evidence of serotonin imbalance in
depression) <a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/35854107/#:~:text=43%2C165,antidepressant%20use%20reduces%20serotonin%20concentration">[83]</a>. <a class="fn-back" href="#ref7">↩</a></li>
<li class=MsoNormal id="fn8">Australian TGA Safety Update, <i>Updated warnings about persistent sexual dysfunction
for antidepressants</i> (23 May 2024) <a target="_blank" rel="noopener" href="https://www.tga.gov.au/news/safety-updates/updated-warnings-about-persistent-sexual-dysfunction-antidepressants#:~:text=Sexual%20dysfunction%20is%20a%20known,PIs%20in%20this%20drug%20class">[27]</a>
<a target="_blank" rel="noopener" href="https://www.tga.gov.au/news/safety-updates/updated-warnings-about-persistent-sexual-dysfunction-antidepressants#:~:text=,%E2%80%93%20desvenlafaxine%2C%20duloxetine%20and%20venlafaxine">[84]</a>. <a class="fn-back" href="#ref8">↩</a></li>
<li class=MsoNormal id="fn9">David Healy, <i>Expert Report</i> in Tobin v. GSK (2000) (on Paxil’s induction of
akathisia, agitation leading to violence) <a target="_blank" rel="noopener" href="https://www.theguardian.com/uk/2001/jun/08/sarahboseley1#:~:text=But%20evidence%20was%20presented%20in,he%20said">[33]</a>
<a target="_blank" rel="noopener" href="https://law.justia.com/cases/federal/district-courts/FSupp2/164/1278/2459767/#:~:text=by%20the%20jury%2C%20was%20of,%28See%20Trial">[34]</a>. <a class="fn-back" href="#ref9">↩</a></li>
<li class=MsoNormal id="fn10"><b>In re Paxil Litigation</b> (Andrew Bodnar deposition, 2005) (GSK chief of clinical
psychiatry acknowledging misclassification of suicidal events in trials). <a class="fn-back" href="#ref10">↩</a></li>
</ol>
<p><i>(Sources include FDA hearings, legal case records, scientific studies, and investigative journalism as cited throughout this article.)</i></p>
<div class=MsoNormal align=center>
<hr size=2 align=center>
<p><a href="https://www.newyorker.com/magazine/2010/03/01/head-case-2#:~:text=metaphysics%20,serotonin%20and%20other%20brain%20chemicals">[1]</a>
<a href="https://www.newyorker.com/magazine/2010/03/01/head-case-2#:~:text=Business%2C%20however%2C%20is%20extremely%20good,What%20does%20it%20all%20mean">[2]</a>
<a href="https://www.newyorker.com/magazine/2010/03/01/head-case-2#:~:text=There%20is%20suspicion%20that%20the,for%20official%20diagnoses%2C%20the%20Diagnostic">[3]</a>
<a href="https://www.newyorker.com/magazine/2010/03/01/head-case-2#:~:text=His%20answer%20is%20that%20the,paid%20volunteers%29%20nor%20the">[4]</a>
<a href="https://www.newyorker.com/magazine/2010/03/01/head-case-2#:~:text=Kirsch%20concludes%20that%20since%20antidepressants,He%20says%20it%20really%20works">[5]</a>
Head Case | The New Yorker</p>
<p><a href="https://www.newyorker.com/magazine/2010/03/01/head-case-2">https://www.newyorker.com/magazine/2010/03/01/head-case-2</a></p>
<p><a href="https://pubmed.ncbi.nlm.nih.gov/35854107/#:~:text=43%2C165,antidepressant%20use%20reduces%20serotonin%20concentration">[7]</a>
<a href="https://pubmed.ncbi.nlm.nih.gov/35854107/#:~:text=43%2C165,antidepressant%20use%20reduces%20serotonin%20concentration">[83]</a>
The serotonin theory of depression: a systematic umbrella review of the evidence - PubMed</p>
<p><a href="https://pubmed.ncbi.nlm.nih.gov/35854107/">https://pubmed.ncbi.nlm.nih.gov/35854107/</a></p>
<p><a href="https://www.mdedge.com/pediatricnews/article/106100/depression/antidepressant-use-children-adolescents-may-double#:~:text=an%20association%20with%20aggressive%20behavior,2.95">[15]</a>
<a href="https://www.mdedge.com/pediatricnews/article/106100/depression/antidepressant-use-children-adolescents-may-double#:~:text=When%20they%20separated%20the%20adult,5.04">[16]</a>
Antidepressant use in children, adolescents may double aggression, suicidality risk | MDedge</p>
<p><a href="https://www.bmj.com/content/358/bmj.j3697/rr-4#:~:text=Antidepressants%20increase%20the%20risk%20of,CI%201.62%20to%204.81">[24]</a>
Antidepressants increase the risk of suicide, violence and homicide ...</p>
<p><a href="https://www.bmj.com/content/358/bmj.j3697/rr-4">https://www.bmj.com/content/358/bmj.j3697/rr-4</a></p>
<p><a href="https://x.com/woodymatters/status/1956445709785240039#:~:text=Kim%20Witczak%20on%20X%3A%20,ideation%20associated%20with%20these">[25]</a>
Kim Witczak on X: "It's about time that @US_FDA investigates the ...</p>
<p><a href="https://x.com/woodymatters/status/1956445709785240039">https://x.com/woodymatters/status/1956445709785240039</a></p>
<p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1564177/#:~:text=,of%20trials%20comparing%20paroxetine">[26]</a>
Antidepressants and Violence: Problems at the Interface of Medicine ...</p>
<p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1564177/">https://pmc.ncbi.nlm.nih.gov/articles/PMC1564177/</a></p>
<p><a href="https://www.tga.gov.au/news/safety-updates/updated-warnings-about-persistent-sexual-dysfunction-antidepressants#:~:text=Sexual%20dysfunction%20is%20a%20known,PIs%20in%20this%20drug%20class">[27]</a>
Updated warnings about persistent sexual dysfunction for antidepressants | Therapeutic Goods Administration (TGA)</p>
<p><a href="https://www.tga.gov.au/news/safety-updates/updated-warnings-about-persistent-sexual-dysfunction-antidepressants">https://www.tga.gov.au/news/safety-updates/updated-warnings-about-persistent-sexual-dysfunction-antidepressants</a></p>
<p><a href="https://pubmed.ncbi.nlm.nih.gov/34627736/#:~:text=,condition%20that%20persists%20after">[29]</a>
Post-SSRI Sexual Dysfunction (PSSD): Biological Plausibility ...</p>
<p><a href="https://pubmed.ncbi.nlm.nih.gov/34627736/">https://pubmed.ncbi.nlm.nih.gov/34627736/</a></p>
<p><a href="https://www.theguardian.com/uk/2001/jun/11/highereducation.medicalscience#:~:text=David%20Healy%2C%20director%20of%20the%20,only%20a%20couple%20of%20weeks">[30]</a>
Murder, suicide. A bitter aftertaste for the 'wonder' depression drug | UK news | The Guardian</p>
<p><a href="https://www.theguardian.com/uk/2001/jun/11/highereducation.medicalscience">https://www.theguardian.com/uk/2001/jun/11/highereducation.medicalscience</a></p>
<p><a href="https://www.theguardian.com/uk/2001/jun/08/sarahboseley1#:~:text=But%20evidence%20was%20presented%20in,he%20said">[33]</a>
Drug 'drove father to kill family' | UK news | The Guardian</p>
<p><a href="https://www.theguardian.com/uk/2001/jun/08/sarahboseley1">https://www.theguardian.com/uk/2001/jun/08/sarahboseley1</a></p>
<p><a href="https://law.justia.com/cases/federal/district-courts/FSupp2/164/1278/2459767/#:~:text=by%20the%20jury%2C%20was%20of,%28See%20Trial">[34]</a>
Estates of Tobin Ex Rel. Tobin v. SMITHKLINE, 164 F. Supp. 2d 1278 (D. Wyo. 2001) :: Justia</p>
<p><a href="https://law.justia.com/cases/federal/district-courts/FSupp2/164/1278/2459767/">https://law.justia.com/cases/federal/district-courts/FSupp2/164/1278/2459767/</a></p>
<p><a href="https://www.theguardian.com/uk/2001/may/26/sarahboseley#:~:text=Hawkins%27%20actions%20were%20totally%20out,of%20character">[41]</a>
Prozac class drug blamed for killing | UK news | The Guardian</p>
<p><a href="https://www.theguardian.com/uk/2001/may/26/sarahboseley">https://www.theguardian.com/uk/2001/may/26/sarahboseley</a></p>
<p><a href="https://www.madinamerica.com/2025/05/father-kills-son-because-of-antidepressants/#:~:text=From%20Josef%20Witt">[48]</a>
Father Kills Son Because of Antidepressants - Mad In America</p>
<p><a href="https://www.madinamerica.com/2025/05/father-kills-son-because-of-antidepressants/">https://www.madinamerica.com/2025/05/father-kills-son-because-of-antidepressants/</a></p>
<p><a href="https://www.rmoutlook.com/national-news/man-who-killed-son-waited-too-long-to-sue-antidepressant-maker-court-rules-2549043#:~:text=Man%20who%20killed%20son%20waited,had%20allowed%20Carmichael%27s%20claim">[49]</a>
Man who killed son waited too long to sue antidepressant maker ...</p>
<p><a href="https://www.rmoutlook.com/national-news/man-who-killed-son-waited-too-long-to-sue-antidepressant-maker-court-rules-2549043">https://www.rmoutlook.com/national-news/man-who-killed-son-waited-too-long-to-sue-antidepressant-maker-court-rules-2549043</a></p>
<p><a href="https://davidhealy.org/professional-suicide-the-clancy-case/#:~:text=Professional%20Suicide%20%E2%80%93%20The%20Clancy,Jennifer%2C%20and%20Sebastian%27s%20brother">[50]</a>
Professional Suicide – The Clancy Case - Dr. David Healy</p>
<p><a href="https://davidhealy.org/professional-suicide-the-clancy-case/">https://davidhealy.org/professional-suicide-the-clancy-case/</a></p>
<p><a href="https://cchrireland.ie/rest-in-peace/#:~:text=Rest%20in%20Peace%20,depressant%2C%20Citalopram%2C%20in%20his%20system">[51]</a>
Rest in Peace - Citizens Commission on Human Rights Ireland</p>
<p><a href="https://cchrireland.ie/rest-in-peace/">https://cchrireland.ie/rest-in-peace/</a></p>
<p><a href="https://www.irishtimes.com/news/anti-depressants-to-blame-for-death-mother-says-1.652622#:~:text=%E2%80%9C%20,happen%20to%20anybody%2C%E2%80%9D%20she%20said">[52]</a>
Anti-depressants to blame for death, mother says – The Irish Times</p>
<p><a href="https://www.irishtimes.com/news/anti-depressants-to-blame-for-death-mother-says-1.652622">https://www.irishtimes.com/news/anti-depressants-to-blame-for-death-mother-says-1.652622</a></p>
<p><a href="https://thetech.com/2011/02/08/annatang-v131-n3#:~:text=Tang%20came%20to%20the%20attention,gain%20access%20to%20Styke%E2%80%99s%20room">[57]</a>
Anna Tang finished with court, now a free woman | The Tech</p>
<p><a href="https://thetech.com/2011/02/08/annatang-v131-n3">https://thetech.com/2011/02/08/annatang-v131-n3</a></p>
<p><a href="https://www.lawyersandsettlements.com/blog/from-medical-misdiagnosis-to-sexual-assault-of-a-minor-the-story-of-michelle-francoeur.html#:~:text=In%202008%2C%20the%20then%2037,is%20when%20her%20problems%20began">[60]</a>
From Medical Misdiagnosis to Sexual Assault of a Minor – the Story of Michelle Francoeur</p>
<p><a href="https://www.lawyersandsettlements.com/blog/from-medical-misdiagnosis-to-sexual-assault-of-a-minor-the-story-of-michelle-francoeur.html">https://www.lawyersandsettlements.com/blog/from-medical-misdiagnosis-to-sexual-assault-of-a-minor-the-story-of-michelle-francoeur.html</a></p>
<p><a href="https://law.justia.com/cases/federal/appellate-courts/F3/367/1013/495736/#:~:text=delusions%2C%20hallucinations%2C%20and%20%22out,have%20the%20necessary%20criminal%20responsibility">[68]</a>
Ryan P. Ehlis; Angie Moreno, Individually, and As Surviving Parents of Tyra Lynn Ehlis, Deceased, Appellants/cross Appellees, v. Shire Richwood, Inc., Now Known As Shire Us, Inc., Appellee/cross Appellant,shire Pharmaceuticals Group, Plc, Defendant.product Liability Advisory Council, Incorporated; Pharmaceutical Research and Manufacturers of America, Amici on Behalf of Appellee, 367 F.3d 1013 (8th Cir. 2004) :: Justia</p>
<p><a href="https://law.justia.com/cases/federal/appellate-courts/F3/367/1013/495736/">https://law.justia.com/cases/federal/appellate-courts/F3/367/1013/495736/</a></p>
<p>[75] [76] [77] all_fda_hearings_combined.pdf</p>
<p>file://file-EAyhcBzwK5YWsLr8CoA4UY</p>
`;

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    // Wrap bracket-only footnote anchors like "[12]" in <sup class="fn-ref"> so CSS makes them small/superscript
    try {
      const anchors: NodeListOf<HTMLAnchorElement> = this.el.nativeElement.querySelectorAll('a');
      anchors.forEach(a => {
        const txt = (a.textContent || '').trim();
        if (/^\[\d+\]$/.test(txt)) {
          const sup = document.createElement('sup');
          sup.className = 'fn-ref';
          sup.textContent = txt;
          a.textContent = '';
          a.appendChild(sup);
        }
      });
    } catch (e) {
      // silent fail - non-critical enhancement
      console.error('Footnote superscript transform failed', e);
    }
  }

}
