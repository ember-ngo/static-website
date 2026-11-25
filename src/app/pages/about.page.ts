import { Component, input } from '@angular/core';
import { Post, postRouteMeta } from '../shared/content';
import { PostView } from '../shared/post-view';

export const routeMeta = postRouteMeta(() => 'about');

@Component({
  imports: [PostView],
  template: `<app-post-view [post]="post()" />`,
})
export default class AboutPage {
  readonly post = input.required<Post | null>();
}
