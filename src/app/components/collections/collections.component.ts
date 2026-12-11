import { Component } from '@angular/core';
import { ImgSrcDirective } from '../../core/img-src.directive';
import { RevealDirective } from '../../core/reveal.directive';
import { ImageKey } from '../../core/images';

interface Collection { key: ImageKey; name: string; }

@Component({
  selector: 'app-collections',
  standalone: true,
  imports: [ImgSrcDirective, RevealDirective],
  templateUrl: './collections.component.html',
  styleUrl: './collections.component.css',
})
export class CollectionsComponent {
  readonly collections: Collection[] = [
    { key: 'ganesha', name: 'Lord Ganesha' },
    { key: 'krishna', name: 'Lord Krishna' },
    { key: 'mata',    name: 'Mata Rani' },
    { key: 'shiv',    name: 'Shiv Ji' },
    { key: 'hanuman', name: 'Hanuman Ji' },
    { key: 'buddha',  name: 'Buddha' },
    { key: 'other',   name: 'Other Idols' },
  ];
}
