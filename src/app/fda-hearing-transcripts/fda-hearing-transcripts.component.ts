import { Component, OnInit } from '@angular/core';
import { PdfViewerComponent } from 'ng2-pdf-viewer';

@Component({
  selector: 'app-fda-hearing-transcripts',
  imports: [PdfViewerComponent],
  templateUrl: './fda-hearing-transcripts.component.html',
  styleUrls: ['./fda-hearing-transcripts.component.sass']
})
export class FdaHearingTranscriptsComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

}
