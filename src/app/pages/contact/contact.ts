import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-4xl mx-auto px-4 py-20 text-center font-mono">
      <p class="text-xs text-neutral-500 uppercase font-bold">Redirecting to About & Contact section...</p>
    </div>
  `
})
export class ContactComponent implements OnInit {
  private router = inject(Router);

  ngOnInit(): void {
    this.router.navigateByUrl('/about#contact');
  }
}
