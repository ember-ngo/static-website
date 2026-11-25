import { Component, input } from '@angular/core';
import { Post, postRouteMeta } from '../../shared/content';
import { PostView } from '../../shared/post-view';

export const routeMeta = postRouteMeta((route) => `b/${route.paramMap.get('slug')}`);

@Component({
  imports: [PostView],
  template: `<app-post-view [post]="post()" />`,
})
export default class OfficialPostPage {
  readonly post = input.required<Post | null>();
}
