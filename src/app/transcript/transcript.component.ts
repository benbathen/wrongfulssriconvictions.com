import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PdfReaderComponent } from '../shared/pdf-reader.component';

@Component({
  selector: 'app-transcript',
  imports: [PdfReaderComponent, RouterLink],
  templateUrl: './transcript.component.html',
  styleUrls: ['./transcript.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TranscriptComponent {}
