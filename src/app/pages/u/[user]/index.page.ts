import { Component, computed, input } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { latestPosts } from '../../../shared/content';
import { PostList } from '../../../shared/post-list';
import { SITE_NAME } from '../../../shared/site';

const displayName = (user: string) => user.charAt(0).toUpperCase() + user.slice(1);

export const routeMeta: RouteMeta = {
  title: (route) => `${displayName(route.paramMap.get('user') ?? '')} · ${SITE_NAME}`,
};

@Component({
  imports: [PostList],
  template: `
    <h1>{{ name() }}'s Personal blog</h1>
    <app-post-list [posts]="posts()" />
  `,
})
export default class UserPage {
  readonly user = input.required<string>();

  protected readonly name = computed(() => displayName(this.user()));
  protected readonly posts = computed(() => latestPosts(`u/${this.user()}`));
}
