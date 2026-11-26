import React from 'react';
import { AccordionFilmstrip } from './AccordionFilmstrip';
import { CameraRig } from './CameraRig';
import { ComparisonSymbol } from './ComparisonSymbol';
import { ConstraintCards } from './ConstraintCards';
import { DialogueStage } from './DialogueStage';
import { EraProps } from './EraProps';
import { FlyingCardsStorm } from './FlyingCardsStorm';
import { OmniMachine } from './OmniMachine';
import { PopupBookBase } from './PopupBookBase';
import { WoodDesk } from './WoodDesk';
import { WorldBackdrop } from './WorldBackdrop';

/**
 * Root 3D diorama scene assembling the desk, OMNI machine, dialogue, popup book, and finale cards.
 */
export const DioramaScene: React.FC = (): React.ReactElement => {
  return (
    <group>
      <CameraRig />
      <WoodDesk />
      <OmniMachine />
      <DialogueStage />
      <PopupBookBase>
        <WorldBackdrop />
        <AccordionFilmstrip />
        <EraProps />
        <ConstraintCards />
      </PopupBookBase>
      <ComparisonSymbol />
      <FlyingCardsStorm />
    </group>
  );
};
