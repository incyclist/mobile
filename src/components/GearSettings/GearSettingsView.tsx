import React from 'react';
import type { CyclingModeProperty, Settings } from 'incyclist-services';
import { CyclingModeProperyType } from 'incyclist-services';
import { GearSettingsViewProps } from './types';
import { Dialog } from '../Dialog';
import { SingleSelect } from '../SingleSelect';
import { EditNumber } from '../EditNumber';
import { EditText } from '../EditText';
import { ChipSelect } from '../ChipSelect';

// wide enough for the longest labels (e.g. "Virtual Shifting") to stay on one line
const LABEL_WIDTH = 170;
// the chip row does not wrap, so chips are only used for sets that fit next to the label on a phone
const MAX_CHIP_OPTIONS = 4;
const MAX_CHIP_CHARACTERS = 40;

const getSelectInput = (options: string[]) => {
    const characters = options.reduce((sum, option) => sum + option.length, 0);
    const fitsAsChips = options.length <= MAX_CHIP_OPTIONS && characters <= MAX_CHIP_CHARACTERS;
    return fitsAsChips ? ChipSelect : SingleSelect;
};

/**
 * Pure view for GearSettings
 */
export const GearSettingsView = ({
    mode,
    options,
    settings,
    properties,
    onClose,
    onChangeMode,
    onChangeSetting,
}: GearSettingsViewProps) => {
    const modeOptions = options.map((m) => m.getName());
    const ModeInput = getSelectInput(modeOptions);
    const visibleProperties = properties.filter((p) => !p.condition || p.condition(settings));

    return (
        <Dialog
            title="Bike Preferences"
            variant="full"
            visible={true}
            onOutsideClick={onClose}
            buttons={[{ label: 'Close', primary:true, onClick: onClose }]}
        >
            <ModeInput
                label="Mode"
                labelWidth={LABEL_WIDTH}
                options={modeOptions}
                selected={mode}
                onValueChange={onChangeMode}
            />
            {visibleProperties.map((p) => renderProperty(p, settings, onChangeSetting))}
        </Dialog>
    );
};

const renderProperty = (
    p: CyclingModeProperty,
    settings: Settings,
    onChange: (key: string, value: any) => void
) => {
    const value = settings[p.key] ?? p.default;

    switch (p.type) {
        case CyclingModeProperyType.Integer:
            return (
                <EditNumber
                    key={p.key}
                    label={p.name}
                    labelWidth={LABEL_WIDTH}
                    value={value}
                    min={p.min}
                    max={p.max}
                    digits={0}
                    onValueChange={(v) => onChange(p.key, v)}
                />
            );
        case CyclingModeProperyType.Float:
            return (
                <EditNumber
                    key={p.key}
                    label={p.name}
                    labelWidth={LABEL_WIDTH}
                    value={value}
                    min={p.min}
                    max={p.max}
                    digits={2}
                    onValueChange={(v) => onChange(p.key, v)}
                />
            );
        case CyclingModeProperyType.String:
            return (
                <EditText
                    key={p.key}
                    label={p.name}
                    labelWidth={LABEL_WIDTH}
                    value={value}
                    onValueChange={(v) => onChange(p.key, v)}
                />
            );
        case CyclingModeProperyType.Boolean:
            return (
                <ChipSelect
                    key={p.key}
                    label={p.name}
                    labelWidth={LABEL_WIDTH}
                    options={['Yes', 'No']}
                    selected={value ? 'Yes' : 'No'}
                    onValueChange={(v) => onChange(p.key, v === 'Yes')}
                />
            );
        case CyclingModeProperyType.SingleSelect: {
            const selectOptions = (p.options ?? []).map((o) =>
                typeof o === 'string' ? o : o.label ?? o.key ?? o.toString()
            );
            const Input = getSelectInput(selectOptions);
            return (
                <Input
                    key={p.key}
                    label={p.name}
                    labelWidth={LABEL_WIDTH}
                    options={selectOptions}
                    selected={value}
                    onValueChange={(v) => onChange(p.key, v)}
                />
            );
        }
        case CyclingModeProperyType.MultiSelect: {
            const chipOptions = (p.options ?? []).map((o) =>
                typeof o === 'string' ? o : o.label ?? o.key ?? o.toString()
            );
            const Input = getSelectInput(chipOptions);
            return (
                <Input
                    key={p.key}
                    label={p.name}
                    labelWidth={LABEL_WIDTH}
                    options={chipOptions}
                    selected={value}
                    onValueChange={(v) => onChange(p.key, v)}
                />
            );
        }
        default:
            return null;
    }
};