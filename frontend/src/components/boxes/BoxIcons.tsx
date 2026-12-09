import { MaterialIcon, type MaterialIconProps } from "@/components/icons/MaterialIcon";

/**
 * Icons der Box-Verwaltung (box_gehege_management.html) im Material-Symbols-Raster.
 * add, water_drop, check_box_outline_blank, refresh, chevron_left/right = Material Symbols;
 * fence und pet_supplies sind vereinfacht nachgezeichnet (Material-Pfade dafür liegen nicht vor).
 */

export const FenceIcon = (props: MaterialIconProps) => (
  <MaterialIcon
    {...props}
    path="M160-160v-560l60-80 60 80v560H160Zm260 0v-560l60-80 60 80v560H420Zm260 0v-560l60-80 60 80v560H680ZM120-560v-80h720v80H120Zm0 240v-80h720v80H120Z"
  />
);

export const AddIcon = (props: MaterialIconProps) => (
  <MaterialIcon {...props} path="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
);

export const WaterDropIcon = (props: MaterialIconProps) => (
  <MaterialIcon
    {...props}
    path="M480-80q-137 0-228.5-94T160-408q0-100 79.5-217.5T480-880q161 137 240.5 254.5T800-408q0 140-91.5 234T480-80Zm0-80q104 0 172-70.5T720-408q0-73-60.5-165T480-774Q361-665 300.5-573T240-408q0 107 68 177.5T480-160Z"
  />
);

export const PetSuppliesIcon = (props: MaterialIconProps) => (
  <MaterialIcon
    {...props}
    path="M120-440h720q0 125-82.5 212.5T560-140H400q-115 0-197.5-87.5T120-440Zm92 80q20 56 70 98t118 42h160q68 0 118-42t70-98H212Zm268-160q-50 0-85-35t-35-85q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35Zm0-80q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Z"
  />
);

export const EmptyBoxIcon = (props: MaterialIconProps) => (
  <MaterialIcon
    {...props}
    path="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Z"
  />
);

export const RefillIcon = (props: MaterialIconProps) => (
  <MaterialIcon
    {...props}
    path="M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z"
  />
);

export const ChevronLeftIcon = (props: MaterialIconProps) => (
  <MaterialIcon {...props} path="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z" />
);

export const ChevronRightIcon = (props: MaterialIconProps) => (
  <MaterialIcon {...props} path="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
);
