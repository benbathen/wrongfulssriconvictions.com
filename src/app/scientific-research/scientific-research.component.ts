import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { PdfViewerComponent } from 'ng2-pdf-viewer';

@Component({
  selector: 'app-scientific-research',
  imports: [PdfViewerComponent],
  templateUrl: './scientific-research.component.html',
  styleUrls: ['./scientific-research.component.sass']
})
export class ScientificResearchComponent implements OnInit {

  constructor(sanitizer: DomSanitizer) {

  }

  ngOnInit(): void {
  }

}
