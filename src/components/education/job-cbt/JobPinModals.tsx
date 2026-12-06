import React from 'react';
import {
  SharedBuyNewPinModal,
  SharedCentreOwnerDashboardModal,
  SharedEnterPinModal,
} from '../SharedCbtPinModals';
import {
  getOrCreateJobDeviceId,
  saveLocalJobPinActivation,
  type LocalJobPinActivation,
} from '../../../utils/jobPinActivation';

interface JobEnterPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivated: (activation: LocalJobPinActivation) => void;
  onOpenBuyPin?: () => void;
  defaultName?: string;
  initialPin?: string;
  initialName?: string;
  initialPhone?: string;
}

export const JobEnterPinModal: React.FC<JobEnterPinModalProps> = (props) => (
  <SharedEnterPinModal
    {...props}
    sectorCode="JOB"
    getDeviceId={getOrCreateJobDeviceId}
    saveLocalActivation={(activation) => saveLocalJobPinActivation(activation)}
  />
);

interface JobBuyNewPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEnterPin: () => void;
  onOpenPaystackBuyPin?: () => void;
}

export const JobBuyNewPinModal: React.FC<JobBuyNewPinModalProps> = (props) => (
  <SharedBuyNewPinModal {...props} sectorCode="JOB" />
);

interface JobCentreOwnerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JobCentreOwnerDashboardModal: React.FC<JobCentreOwnerDashboardModalProps> = (
  props
) => <SharedCentreOwnerDashboardModal {...props} sectorCode="JOB" />;
