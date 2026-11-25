import { Component } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { latestPosts } from '../shared/content';
import { PostList } from '../shared/post-list';
import { SITE_NAME } from '../shared/site';

export const routeMeta: RouteMeta = { title: SITE_NAME };

@Component({
  imports: [PostList],
  template: `
    <h1>{{ siteName }}</h1>
    <app-post-list [posts]="posts" />
  `,
})
export default class HomePage {
  protected readonly siteName = SITE_NAME;
  protected readonly posts = latestPosts('b');
}
