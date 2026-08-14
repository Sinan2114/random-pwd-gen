import { Component } from "@angular/core";
import { generatePassword } from "random-pwd-gen";
@Component({
  selector: "app-generator",
  standalone: true,
  template:
    '<button type="button" (click)="generate()">Generate</button><output>{{secret}}</output>',
})
export class GeneratorComponent {
  secret = "";
  generate() {
    this.secret = generatePassword();
  }
}
