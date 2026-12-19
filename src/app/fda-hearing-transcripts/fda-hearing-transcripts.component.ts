import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PdfReaderComponent } from '../shared/pdf-reader.component';

@Component({
  selector: 'app-fda-hearing-transcripts',
  imports: [PdfReaderComponent, RouterLink],
  templateUrl: './fda-hearing-transcripts.component.html',
  styleUrls: ['./fda-hearing-transcripts.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FdaHearingTranscriptsComponent {}
