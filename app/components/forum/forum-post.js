import Component from '@ember/component';
import { action } from '@ember/object';
import moment from 'moment';

const ForumPostComponent = Component.extend({
  showMarkdown: false,
  toggleShowMarkdown: action(function () {
    this.toggleProperty('showMarkdown');
  }),
  quote: action(function () {
    let header = `${this.post.author.get(
      'fullNameWithNicknameMd'
    )} schreef op ${moment(this.post.createdAt).format(
      'dddd D MMMM gggg @ H:mm'
    )}:`;
    header = `> ___${header}___  \n`;
    let { message } = this.post;
    message = `> ${message}`;
    message = message.split('\n').join('\n> ');
    this.addQuote(`${header}${message}`);
  }),
  setContent: action(function (content) {
    this.post.message = content;
  }),
});

ForumPostComponent.reopenClass({
  positionalParams: ['post'],
});

export default ForumPostComponent;
