import { library } from '@fortawesome/fontawesome-svg-core';
import { faAndroid } from '@fortawesome/free-brands-svg-icons/faAndroid';
import { faApple } from '@fortawesome/free-brands-svg-icons/faApple';
import { faWindows } from '@fortawesome/free-brands-svg-icons/faWindows';
import { faYoutube } from '@fortawesome/free-brands-svg-icons/faYoutube';
import { faSquare } from '@fortawesome/free-regular-svg-icons/faSquare';
import { faAngleDown } from '@fortawesome/free-solid-svg-icons/faAngleDown';
import { faArrowDown } from '@fortawesome/free-solid-svg-icons/faArrowDown';
import { faArrowDownWideShort } from '@fortawesome/free-solid-svg-icons/faArrowDownWideShort';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons/faArrowLeft';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons/faArrowRight';
import { faArrowUp } from '@fortawesome/free-solid-svg-icons/faArrowUp';
import { faArrowUpWideShort } from '@fortawesome/free-solid-svg-icons/faArrowUpWideShort';
import { faBeerMugEmpty } from '@fortawesome/free-solid-svg-icons/faBeerMugEmpty';
import { faBold } from '@fortawesome/free-solid-svg-icons/faBold';
import { faBoxArchive } from '@fortawesome/free-solid-svg-icons/faBoxArchive';
import { faBuilding } from '@fortawesome/free-solid-svg-icons/faBuilding';
import { faCalendarDays } from '@fortawesome/free-solid-svg-icons/faCalendarDays';
import { faCheck } from '@fortawesome/free-solid-svg-icons/faCheck';
import { faChevronLeft } from '@fortawesome/free-solid-svg-icons/faChevronLeft';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons/faChevronRight';
import { faCircle } from '@fortawesome/free-solid-svg-icons/faCircle';
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons/faCircleCheck';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons/faCircleInfo';
import { faCircleMinus } from '@fortawesome/free-solid-svg-icons/faCircleMinus';
import { faCircleQuestion } from '@fortawesome/free-solid-svg-icons/faCircleQuestion';
import { faClock } from '@fortawesome/free-solid-svg-icons/faClock';
import { faCode } from '@fortawesome/free-solid-svg-icons/faCode';
import { faComments } from '@fortawesome/free-solid-svg-icons/faComments';
import { faCommentsDollar } from '@fortawesome/free-solid-svg-icons/faCommentsDollar';
import { faCreditCard } from '@fortawesome/free-solid-svg-icons/faCreditCard';
import { faDownload } from '@fortawesome/free-solid-svg-icons/faDownload';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons/faEnvelope';
import { faFile } from '@fortawesome/free-solid-svg-icons/faFile';
import { faFileInvoiceDollar } from '@fortawesome/free-solid-svg-icons/faFileInvoiceDollar';
import { faFilePdf } from '@fortawesome/free-solid-svg-icons/faFilePdf';
import { faGamepad } from '@fortawesome/free-solid-svg-icons/faGamepad';
import { faGlobe } from '@fortawesome/free-solid-svg-icons/faGlobe';
import { faHardDrive } from '@fortawesome/free-solid-svg-icons/faHardDrive';
import { faHeading } from '@fortawesome/free-solid-svg-icons/faHeading';
import { faHouse } from '@fortawesome/free-solid-svg-icons/faHouse';
import { faImage } from '@fortawesome/free-solid-svg-icons/faImage';
import { faItalic } from '@fortawesome/free-solid-svg-icons/faItalic';
import { faLink } from '@fortawesome/free-solid-svg-icons/faLink';
import { faListOl } from '@fortawesome/free-solid-svg-icons/faListOl';
import { faListUl } from '@fortawesome/free-solid-svg-icons/faListUl';
import { faLocationDot } from '@fortawesome/free-solid-svg-icons/faLocationDot';
import { faLock } from '@fortawesome/free-solid-svg-icons/faLock';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons/faMagnifyingGlass';
import { faMoneyBill } from '@fortawesome/free-solid-svg-icons/faMoneyBill';
import { faNewspaper } from '@fortawesome/free-solid-svg-icons/faNewspaper';
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons/faPaperPlane';
import { faPause } from '@fortawesome/free-solid-svg-icons/faPause';
import { faPenToSquare } from '@fortawesome/free-solid-svg-icons/faPenToSquare';
import { faPencil } from '@fortawesome/free-solid-svg-icons/faPencil';
import { faPeopleGroup } from '@fortawesome/free-solid-svg-icons/faPeopleGroup';
import { faPeopleRoof } from '@fortawesome/free-solid-svg-icons/faPeopleRoof';
import { faPersonCirclePlus } from '@fortawesome/free-solid-svg-icons/faPersonCirclePlus';
import { faPhone } from '@fortawesome/free-solid-svg-icons/faPhone';
import { faPlus } from '@fortawesome/free-solid-svg-icons/faPlus';
import { faQuoteLeft } from '@fortawesome/free-solid-svg-icons/faQuoteLeft';
import { faRightFromBracket } from '@fortawesome/free-solid-svg-icons/faRightFromBracket';
import { faRightToBracket } from '@fortawesome/free-solid-svg-icons/faRightToBracket';
import { faStrikethrough } from '@fortawesome/free-solid-svg-icons/faStrikethrough';
import { faSuitcase } from '@fortawesome/free-solid-svg-icons/faSuitcase';
import { faTag } from '@fortawesome/free-solid-svg-icons/faTag';
import { faThumbtack } from '@fortawesome/free-solid-svg-icons/faThumbtack';
import { faTrash } from '@fortawesome/free-solid-svg-icons/faTrash';
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons/faTriangleExclamation';
import { faUpload } from '@fortawesome/free-solid-svg-icons/faUpload';
import { faUser } from '@fortawesome/free-solid-svg-icons/faUser';
import { faUsers } from '@fortawesome/free-solid-svg-icons/faUsers';
import { faWandMagicSparkles } from '@fortawesome/free-solid-svg-icons/faWandMagicSparkles';
import { faWrench } from '@fortawesome/free-solid-svg-icons/faWrench';
import { faXmark } from '@fortawesome/free-solid-svg-icons/faXmark';

// Only the icons listed here are in the bundle: the full sets are over 1.5 MB.
// Import each icon from its own file, because the classic build has no
// tree-shaking. An icon that is used but missing here renders nothing and logs
// 'Could not find icon' in the console.
library.add(
  faAndroid,
  faAngleDown,
  faApple,
  faArrowDown,
  faArrowDownWideShort,
  faArrowLeft,
  faArrowRight,
  faArrowUp,
  faArrowUpWideShort,
  faBeerMugEmpty,
  faBold,
  faBoxArchive,
  faBuilding,
  faCalendarDays,
  faCheck,
  faChevronLeft,
  faChevronRight,
  faCircle,
  faCircleCheck,
  faCircleInfo,
  faCircleMinus,
  faCircleQuestion,
  faClock,
  faCode,
  faComments,
  faCommentsDollar,
  faCreditCard,
  faDownload,
  faEnvelope,
  faFile,
  faFileInvoiceDollar,
  faFilePdf,
  faGamepad,
  faGlobe,
  faHardDrive,
  faHeading,
  faHouse,
  faImage,
  faItalic,
  faLink,
  faListOl,
  faListUl,
  faLocationDot,
  faLock,
  faMagnifyingGlass,
  faMoneyBill,
  faNewspaper,
  faPaperPlane,
  faPause,
  faPenToSquare,
  faPencil,
  faPeopleGroup,
  faPeopleRoof,
  faPersonCirclePlus,
  faPhone,
  faPlus,
  faQuoteLeft,
  faRightFromBracket,
  faRightToBracket,
  faSquare,
  faStrikethrough,
  faSuitcase,
  faTag,
  faThumbtack,
  faTrash,
  faTriangleExclamation,
  faUpload,
  faUser,
  faUsers,
  faWandMagicSparkles,
  faWindows,
  faWrench,
  faXmark,
  faYoutube
);
