import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RouteMeta } from '@analogjs/router';
import { SITE_NAME } from '../shared/site';

export const routeMeta: RouteMeta = { title: `Not found · ${SITE_NAME}` };

@Component({
  imports: [RouterLink],
  template: `
    <h1>Not found</h1>
    <p>This page doesn't exist. <a routerLink="/">Go home</a>.</p>
  `,
})
export default class NotFoundPage {}
