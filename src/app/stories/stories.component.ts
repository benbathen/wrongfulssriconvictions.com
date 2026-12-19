import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PdfReaderComponent } from '../shared/pdf-reader.component';

@Component({
  selector: 'app-stories',
  imports: [PdfReaderComponent, RouterLink],
  templateUrl: './stories.component.html',
  styleUrls: ['./stories.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoriesComponent {}
