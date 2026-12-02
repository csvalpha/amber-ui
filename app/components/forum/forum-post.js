import Component from '@glimmer/component';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';
import moment from 'moment';

export default class ForumPostComponent extends Component {
  @tracked showMarkdown = false;

  @action
  toggleShowMarkdown() {
    this.showMarkdown = !this.showMarkdown;
  }

  @action
  quote() {
    const { post } = this.args;
    let header = `${post.author.get(
      'fullNameWithNicknameMd'
    )} schreef op ${moment(post.createdAt).format('dddd D MMMM gggg @ H:mm')}:`;
    header = `> ___${header}___  \n`;
    let message = `> ${post.message}`;
    message = message.split('\n').join('\n> ');
    this.args.addQuote(`${header}${message}`);
  }
}
