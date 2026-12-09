import { MaterialIcon, type MaterialIconProps } from "@/components/icons/MaterialIcon";

/** Icons der Tierakte (tier_detail_bearbeiten.html): arrow_back, check, edit, delete (gefüllt), add_a_photo. */

export const ArrowBackIcon = (props: MaterialIconProps) => (
  <MaterialIcon {...props} path="m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z" />
);

export const CheckIcon = (props: MaterialIconProps) => (
  <MaterialIcon {...props} path="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z" />
);

export const EditIcon = (props: MaterialIconProps) => (
  <MaterialIcon
    {...props}
    path="M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z"
  />
);

export const DeleteIcon = (props: MaterialIconProps) => (
  <MaterialIcon
    {...props}
    path="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm80-160h80v-360h-80v360Zm160 0h80v-360h-80v360Z"
  />
);

export const AddPhotoIcon = (props: MaterialIconProps) => (
  <MaterialIcon
    {...props}
    path="M440-440ZM120-120q-33 0-56.5-23.5T40-200v-480q0-33 23.5-56.5T120-760h126l74-80h240v80H355l-73 80H120v480h640v-360h80v360q0 33-23.5 56.5T760-120H120Zm640-560v-80h-80v-80h80v-80h80v80h80v80h-80v80h-80ZM440-260q75 0 127.5-52.5T620-440q0-75-52.5-127.5T440-620q-75 0-127.5 52.5T260-440q0 75 52.5 127.5T440-260Zm0-80q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29Z"
  />
);
