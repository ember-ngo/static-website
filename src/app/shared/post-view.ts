import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MarkdownComponent } from '@analogjs/content';
import { Post, toDate } from './content';

/** Renders one content file (or a not-found message when it's null). */
@Component({
  selector: 'app-post-view',
  imports: [MarkdownComponent, DatePipe, RouterLink],
  template: `
    @if (post(); as post) {
      <article>
        <header>
          <h1>{{ post.attributes.title }}</h1>
          @if (published(); as date) {
            <p class="meta">
              <time [attr.datetime]="date.toISOString().slice(0, 10)">
                {{ date | date: 'longDate' : 'UTC' }}
              </time>
              @if (updated(); as upd) {
                · Updated
                <time [attr.datetime]="upd.toISOString().slice(0, 10)">
                  {{ upd | date: 'longDate' : 'UTC' }}
                </time>
              }
            </p>
          }
        </header>
        <analog-markdown class="prose" [content]="post.html" />
      </article>
    } @else {
      <h1>Not found</h1>
      <p>This page doesn't exist. <a routerLink="/">Go home</a>.</p>
    }
  `,
})
export class PostView {
  readonly post = input.required<Post | null>();

  protected readonly published = computed(() => toDate(this.post()?.attributes.published));
  /** Only shown when it differs from the publication date. */
  protected readonly updated = computed(() => {
    const pub = this.published();
    const upd = toDate(this.post()?.attributes.updated);
    return upd && pub && upd.getTime() > pub.getTime() ? upd : undefined;
  });
}
