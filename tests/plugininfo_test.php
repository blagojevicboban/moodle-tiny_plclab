<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * PHPUnit tests for tiny_plclab plugininfo.
 *
 * @package    tiny_plclab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace tiny_plclab;

use advanced_testcase;
use context_course;

/**
 * Tests for {@see plugininfo}.
 *
 * @package    tiny_plclab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \tiny_plclab\plugininfo
 */
final class plugininfo_test extends advanced_testcase {
    /**
     * Test that plugin buttons and menuitems are registered.
     */
    public function test_buttons_and_menuitems(): void {
        $this->assertEquals(['tiny_plclab/tiny_plclab'], plugininfo::get_available_buttons());
        $this->assertEquals(['tiny_plclab/tiny_plclab'], plugininfo::get_available_menuitems());
    }

    /**
     * Test capability gating in is_enabled().
     */
    public function test_is_enabled_respects_capability(): void {
        $this->resetAfterTest();

        $course = $this->getDataGenerator()->create_course();
        $context = context_course::instance($course->id);

        $teacher = $this->getDataGenerator()->create_user();
        $student = $this->getDataGenerator()->create_user();
        $this->getDataGenerator()->enrol_user($teacher->id, $course->id, 'editingteacher');
        $this->getDataGenerator()->enrol_user($student->id, $course->id, 'student');

        $this->setUser($teacher);
        $this->assertTrue(plugininfo::is_enabled($context, [], []));

        $this->setUser($student);
        $this->assertFalse(plugininfo::is_enabled($context, [], []));
    }
}
