import { Factory } from 'miragejs';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  function: faker.person.jobTitle,
  startDate: faker.date.past,
});
