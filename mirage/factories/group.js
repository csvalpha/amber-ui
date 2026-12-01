import { Factory, trait } from 'ember-cli-mirage';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  name: faker.person.firstName,
  description: faker.lorem.sentence,
  descriptionCamofied: faker.lorem.paragraph,
  kind: () =>
    faker.helpers.arrayElement([
      'bestuur',
      'commissie',
      'dispuut',
      'genootschap',
      'groep',
      'huis',
      'kiemgroep',
      'curiositas',
    ]),
  recognizedAtGma: 'ALV 1',
  avatarThumbUrl: null,

  withMembers: trait({
    afterCreate(group, server) {
      server.createList('membership', 5, {
        group,
        user: server.create('user'),
      });
    },
  }),
});
