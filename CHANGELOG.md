# Changelog

## 1.1.0 - 2026-12-27
- Added an option to show or hide the built-in exercise menu (`data-presets`) in the insert/edit dialog.
- Lazy-loads `filter_plclab/ui/workspace-lazy` only when the TinyMCE dialog is opened.
- Enabled unconditional Moodle Plugin CI on pull requests and forks.

## 1.0.1 - 2026-12-27
- Fixed: the toolbar button and the menu item show the PLCLab ladder icon instead of the LogicLab icon.

## 1.0.0 - 2026-12-09 (stable)
- First stable release of Tiny PLCLab (`MATURITY_STABLE`, requires `filter_plclab` 1.0.0).
- Inserts and edits all 38 PLCLab presets and custom programs including process scenes, hardware wiring boards, HMI
  operator panels and troubleshooting exercises.

## 0.8.0 - 2026-12-09 (alpha)
- Requires filter_plclab 0.8.0: programs inserted by the button include sandbox tag forcing, selective timing trace,
  static ladder diagnostics and find-the-bug troubleshooting exercises.

## 0.7.0 - 2026-12-09 (alpha)
- Requires filter_plclab 0.7.0: programs inserted by the button can include an HMI operator panel (buttons, lamps,
  numeric displays, analogue gauges and bar meters) working alongside process scenes.

## 0.6.0 - 2026-12-09 (alpha)
- Requires filter_plclab 0.6.0: programs inserted by the button can include interactive hardware wiring schematics
  (power, buttons, PNP/NPN sensors, relay/transistor outputs, 0-10 V and 4-20 mA analogue sensors).

## 0.5.0 - 2026-12-09 (alpha)
- Requires filter_plclab 0.5.0: programs inserted by the button can include animated process scenes (tank, car park,
  traffic light, box packing, garage door, chamber heater, and two-stage conveyor belt).

## 0.4.0 - 2026-12-10 (alpha)
- Requires filter_plclab 0.4.0: programs inserted by the button can use comparisons, arithmetic, MOV and SCALE and
  analogue inputs.

## 0.3.0 - 2026-12-09 (alpha)
- Requires filter_plclab 0.3.0: programs inserted by the button can use timers and counters and show the timing
  diagram.

## 0.2.0 - 2026-12-09 (alpha)
- Requires filter_plclab 0.2.0: programs inserted by the button are now run and edited in the ladder editor.

## 0.1.0 - 2026-12-09 (alpha)
- Skeleton: TinyMCE button and menu item that insert and edit PLCLab programs through the workspace of filter_plclab.
- English and Serbian (Latin and Cyrillic) strings.
