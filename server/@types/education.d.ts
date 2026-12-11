import {
  educationRoutineDecisionsField,
  educationSchoolMeetingsField,
  educationShareInformationField
} from './fields';

export interface EducationShareInformation {
  noDecisionRequired?: boolean;
  options?: educationShareInformationField[];
  describeArrangement?: string;
  answer?: string;
}

export interface EducationRoutineDecisions {
  noDecisionRequired?: boolean;
  options?: educationRoutineDecisionsField[];
  describeArrangement?: string;
  answer?: string;
}

export interface EducationSchoolMeetings {
  noDecisionRequired?: boolean;
  options?: educationSchoolMeetingsField[];
  describeArrangement?: string;
  answer?: string;
}

export interface Education {
  shareInformation?: EducationShareInformation;
  routineDecisions?: EducationRoutineDecisions;
  schoolMeetings?: EducationSchoolMeetings;
}
