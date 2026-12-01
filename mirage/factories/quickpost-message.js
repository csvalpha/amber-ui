import { Factory } from 'ember-cli-mirage';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  message: faker.lorem.sentence,
  createdAt: () => faker.date.between({ from: '2016-04-20', to: '2016-04-25' }),
});
