import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PdfReaderComponent } from '../shared/pdf-reader.component';

@Component({
  selector: 'app-dna-evidence',
  imports: [PdfReaderComponent, RouterLink],
  templateUrl: './dna-evidence.component.html',
  styleUrls: ['./dna-evidence.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DnaEvidenceComponent {}
