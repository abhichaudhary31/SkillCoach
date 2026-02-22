export const DETECTION_LABELS: Record<string, string[]> = {
  'construction-LADDER_001': [
    'ladder',
    'ladder_feet',
    'ladder_top_contact',
    'stabilizer_or_tieoff',
    'trip_hazard',
    'wet_floor_or_slip_risk',
    'obstruction_overhead',
    'ppe_hard_hat',
    'ppe_harness',
    'unknown_risk_area',
  ],
  'construction-PPE_001': [
    'ppe_hard_hat',
    'ppe_gloves',
    'ppe_safety_glasses',
    'ppe_harness',
    'ppe_high_vis',
    'missing_ppe_possible',
    'unknown_risk_area',
  ],
  'retail-SHELF_FIFO_001': [
    'shelf',
    'product',
    'price_label',
    'empty_space',
    'overstock',
    'damaged_item_possible',
    'unknown_risk_area',
  ],
  'retail-SHELF_FACE_001': [
    'shelf',
    'product',
    'messy_shelf',
    'empty_space',
    'price_label',
    'unknown_risk_area',
  ],
  'healthline-HAND_HYGIENE_001': [
    'hand_sanitizer_dispenser',
    'sink',
    'soap_dispenser',
    'ppe_gloves',
    'unknown_risk_area',
  ],
  'healthline-PPE_DONDOFF_001': [
    'ppe_mask',
    'ppe_gloves',
    'ppe_gown',
    'ppe_face_shield',
    'ppe_hand_sanitizer',
    'missing_ppe_possible',
    'unknown_risk_area',
  ],
};

export function getLabelsForSkill(role: string, skillId: string): string[] {
  const key = `${role}-${skillId}`;
  return DETECTION_LABELS[key] || ['unknown_risk_area'];
}
