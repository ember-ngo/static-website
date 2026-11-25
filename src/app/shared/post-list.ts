import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PostLink } from './content';

@Component({
  selector: 'app-post-list',
  imports: [RouterLink, DatePipe],
  template: `
    @if (posts().length) {
      <ol class="post-list">
        @for (post of posts(); track post.url) {
          <li>
            <a [routerLink]="post.url">
              <h2>{{ post.title }}</h2>
              @if (post.published) {
                <time [attr.datetime]="post.published.toISOString().slice(0, 10)">
                  {{ post.published | date: 'mediumDate' : 'UTC' }}
                </time>
              }
              @if (post.summary) {
                <p>{{ post.summary }}</p>
              }
            </a>
          </li>
        }
      </ol>
    } @else {
      <p class="muted">Nothing here yet.</p>
    }
  `,
  styles: `
    .post-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 0.5rem;
    }
    a {
      display: block;
      padding: 1rem 1.25rem;
      margin: 0 -1.25rem;
      border-radius: var(--mat-sys-corner-large);
      color: inherit;
      text-decoration: none;
      transition: background-color 120ms ease;
    }
    a:hover,
    a:focus-visible {
      background: var(--mat-sys-surface-container);
    }
    h2 {
      font: var(--mat-sys-title-large);
      margin: 0 0 0.25rem;
      color: var(--mat-sys-primary);
    }
    time {
      font: var(--mat-sys-label-medium);
      color: var(--mat-sys-on-surface-variant);
    }
    p {
      margin: 0.35rem 0 0;
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class PostList {
  readonly posts = input.required<PostLink[]>();
}
