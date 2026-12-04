import Helper from '@ember/component/helper';
import { objectAt } from 'amber-ui/utils/array';

export default Helper.helper(([array, index]) => {
  return objectAt(array, index);
});
