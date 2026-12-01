import { Factory } from 'miragejs';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  name: faker.lorem.sentence,
  date: faker.date.future,

  afterCreate(collection, server) {
    collection.author = server.create('user');
    collection.save();
  },
});
