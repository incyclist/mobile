import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import * as SafeAreaContext from 'react-native-safe-area-context';
import { SettingsSlideIn, computeCompactRowHeight } from './SettingsSlideIn';
import { SettingsSectionItem } from './types';

const MOCK_SECTIONS: SettingsSectionItem[] = [
    { label: 'Gear',    onPress: jest.fn() },
    { label: 'Ride',    onPress: jest.fn() },
    { label: 'Routes',  onPress: jest.fn() },
    { label: 'Apps',    onPress: jest.fn() },
    { label: 'Support', onPress: jest.fn() },
];

describe('SettingsSlideIn', () => {
    it('renders null when visible=false and animation complete', () => {
        const { queryByTestId } = render(
            <SettingsSlideIn 
                visible={false} 
                sections={MOCK_SECTIONS} 
                onClose={jest.fn()} 
                onSectionPress={jest.fn()} 
            />
        );
        expect(queryByTestId('settings-slide-in')).toBeNull();
    });

    it('renders section rows when visible=true', () => {
        const { getByText } = render(
            <SettingsSlideIn 
                visible={true} 
                sections={MOCK_SECTIONS} 
                onClose={jest.fn()} 
                onSectionPress={jest.fn()} 
            />
        );
        
        expect(getByText('Gear')).toBeTruthy();
        expect(getByText('Ride')).toBeTruthy();
        expect(getByText('Apps')).toBeTruthy();
        expect(getByText('Support')).toBeTruthy();
    });

    it('tapping a section row calls onSectionPress with the correct label', () => {
        const onSectionPress = jest.fn();
        const { getByTestId } = render(
            <SettingsSlideIn 
                visible={true} 
                sections={MOCK_SECTIONS} 
                onClose={jest.fn()} 
                onSectionPress={onSectionPress} 
            />
        );

        fireEvent.press(getByTestId('section-Gear'));
        expect(onSectionPress).toHaveBeenCalledWith('Gear');
    });

    it('tapping the backdrop calls onClose', () => {
        const onClose = jest.fn();
        const { getByTestId } = render(
            <SettingsSlideIn 
                visible={true} 
                sections={MOCK_SECTIONS} 
                onClose={onClose} 
                onSectionPress={jest.fn()} 
            />
        );

        fireEvent.press(getByTestId('settings-backdrop'));
        expect(onClose).toHaveBeenCalled();
    });

    describe('computeCompactRowHeight', () => {
        it('fits all five rows on a 360dp-high phone (S23 landscape) without scrolling', () => {
            // 360 - 45.33 nav strip - 15 gesture inset - 2*12 list padding
            const available = 360 - 45.33 - 15 - 24;
            const rowHeight = computeCompactRowHeight(available, 5);
            expect(rowHeight).toBeGreaterThanOrEqual(48);
            expect(rowHeight * 5).toBeLessThanOrEqual(available);
        });

        it('caps the row height on taller screens', () => {
            expect(computeCompactRowHeight(1000, 5)).toBe(64);
        });

        it('never goes below the 48dp touch target and cuts the last row in half when rows do not fit', () => {
            const available = 200;
            const rowHeight = computeCompactRowHeight(available, 5);
            expect(rowHeight).toBeGreaterThanOrEqual(48);
            expect(available / rowHeight).toBeCloseTo(Math.floor(available / rowHeight - 0.5) + 0.5);
        });
    });

    // This panel is always mounted inside ListPageShell's own tree (via NavigationBar), which
    // already shifts everything clear of the notch/cutout via its own paddingLeft/paddingRight -
    // adding a second safe-area inset here doubled it. Row padding is the fixed baseline only.
    describe('safe-area insets', () => {
        afterEach(() => {
            jest.restoreAllMocks();
        });

        it('does not add its own safe-area inset on top of the baseline row padding', () => {
            jest.spyOn(SafeAreaContext, 'useSafeAreaInsets').mockReturnValue({ top: 0, left: 30, right: 0, bottom: 0 });

            const { getByTestId } = render(
                <SettingsSlideIn
                    visible={true}
                    sections={MOCK_SECTIONS}
                    onClose={jest.fn()}
                    onSectionPress={jest.fn()}
                />
            );

            const row = getByTestId('section-Gear');
            const flat = StyleSheet.flatten(row.props.style);
            expect(flat.paddingHorizontal).toBe(20);
        });
    });
});