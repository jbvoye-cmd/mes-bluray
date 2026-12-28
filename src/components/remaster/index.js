import { renderR1 } from './R1'
import { renderR2 } from './R2'
import { renderR3 } from './R3'
import { renderR4 } from './R4'
import { renderR5 } from './R5'
import { renderR6 } from './R6'
import { renderR7 } from './R7'
import { renderN1 } from './N1'
import { renderN2 } from './N2'
import { renderN3 } from './N3'

/** Thèmes remasterisés (prioritaires sur les anciennes versions) */
export const renderRemaster = (theme, a) => renderR1(theme, a) ?? renderR2(theme, a) ?? renderR3(theme, a) ?? renderR4(theme, a) ?? renderR5(theme, a) ?? renderR6(theme, a) ?? renderR7(theme, a) ?? renderN1(theme, a) ?? renderN2(theme, a) ?? renderN3(theme, a)
