import { Component } from "@angular/core";

@Component({
  selector: 'app-loader',
  template: `
<div class="content-loader content-loader-lg mt-25">
  <div class="content-loader-item"></div>
  <div class="content-loader-item"></div>
  <div class="content-loader-item"></div>
</div>
  `,
  styles:[`.content-loader{display:flex;flex-direction:column;gap:.5rem}.content-loader-flat-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem}.content-loader-flat-single{display:grid;grid-template-columns:1fr;gap:.5rem}.content-loader-item{height:1.5rem;border-radius:.375rem;background-color:rgb(228 228 231 );animation:pulse 1.5s ease-in-out infinite;transition:background-color 0.15s}.content-loader-flat-single .content-loader-item{height:10rem;width:100%}.content-loader-flat-grid-3 .content-loader-item{height:10rem}.content-loader-sm .content-loader-item{height:1.5rem}.content-loader-lg .content-loader-item{height:3.5rem}.content-loader-xl .content-loader-item{height:5rem}.content-loader-2xl .content-loader-item{height:6rem}.content-loader-flat{display:grid;grid-template-columns:repeat(3,1fr)}.content-loader-flat-item{height:11rem;width:11rem;border-radius:.375rem;background-color:rgb(228 228 231 );animation:pulse 1.5s ease-in-out infinite;transition:background-color 0.15s}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}@media (prefers-color-scheme:dark){.content-loader-item,.content-loader-flat-item{background-color:RGB(228 228 231 )}}`]
})
export class LoaderComponent {}
