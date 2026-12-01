import { Factory } from 'ember-cli-mirage';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  function: faker.person.jobTitle,
  startDate: faker.date.past,
});
