import { PlusIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import type { Doctor } from '../../types/clinic';
import { btn } from '../../utils/styles';
import { moveItem, removeAt, replaceAt, uniqueId } from './adminUtils';
import {
  CheckboxRow,
  EmptyNotice,
  ImageField,
  ItemCard,
  PanelHeader,
  StringListField,
  SubSection,
  TextField
} from './AdminUI';

export function TeamPanel() {
  const { content, setContent } = useSiteContent();
  const doctors = content.doctors;

  const updateDoctor = (index: number, patch: Partial<Doctor>) =>
    setContent((previous) => ({
      ...previous,
      doctors: replaceAt(previous.doctors, index, { ...previous.doctors[index], ...patch })
    }));

  const addDoctor = () =>
    setContent((previous) => ({
      ...previous,
      doctors: [
        ...previous.doctors,
        {
          id: uniqueId('doctor', previous.doctors.map((doctor) => doctor.id)),
          name: 'New practitioner',
          title: '',
          serviceIds: [],
          locationIds: [],
          languages: ['EN'],
          image: ''
        }
      ]
    }));

  const removeDoctor = (index: number) => {
    const doctor = doctors[index];
    if (!doctor) return;
    if (!window.confirm(`Remove ${doctor.name} from the team?`)) return;
    setContent((previous) => ({ ...previous, doctors: removeAt(previous.doctors, index) }));
  };

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Team"
        description="Practitioners shown on location pages and offered during booking."
        action={
          <button type="button" onClick={addDoctor} className={btn('primary', 'md')}>
            <PlusIcon className="h-4 w-4" aria-hidden="true" />
            Add practitioner
          </button>
        }
      />

      {doctors.length === 0 && <EmptyNotice>No practitioners yet. Add the team that patients can book with.</EmptyNotice>}

      <div className="space-y-3">
        {doctors.map((doctor, index) => (
          <ItemCard
            key={doctor.id}
            title={doctor.name}
            subtitle={doctor.title || 'No title yet'}
            badge={`${doctor.languages.join(' · ')}`}
            onMoveUp={
              index > 0
                ? () => setContent((previous) => ({ ...previous, doctors: moveItem(previous.doctors, index, index - 1) }))
                : undefined
            }
            onMoveDown={
              index < doctors.length - 1
                ? () => setContent((previous) => ({ ...previous, doctors: moveItem(previous.doctors, index, index + 1) }))
                : undefined
            }
            onRemove={() => removeDoctor(index)}
            removeLabel={`Delete ${doctor.name}`}>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Full name" value={doctor.name} onChange={(name) => updateDoctor(index, { name })} />
              <TextField label="Title" value={doctor.title} onChange={(title) => updateDoctor(index, { title })} />
            </div>

            <ImageField
              label="Profile photo"
              value={doctor.image ?? ''}
              onChange={(image) => updateDoctor(index, { image })}
              hint="Optional. Shown on location pages and in the booking step. Upload a square photo for best results."
              previewClassName="aspect-square"
              fit="cover"
            />

            <StringListField
              label="Languages"
              values={doctor.languages}
              onChange={(languages) => updateDoctor(index, { languages })}
              placeholder="e.g. FR"
              hint="Short codes are shown next to the practitioner when booking."
            />

            <div className="grid gap-4 md:grid-cols-2">
              <SubSection title="Services">
                <div className="grid gap-1">
                  {content.services.map((service) => (
                    <CheckboxRow
                      key={service.id}
                      label={service.name}
                      checked={doctor.serviceIds.includes(service.id)}
                      onChange={(checked) =>
                        updateDoctor(index, {
                          serviceIds: checked
                            ? [...doctor.serviceIds, service.id]
                            : doctor.serviceIds.filter((id) => id !== service.id)
                        })
                      }
                    />
                  ))}
                  {content.services.length === 0 && <p className="text-xs text-ink-muted">No services configured.</p>}
                </div>
              </SubSection>

              <SubSection title="Locations">
                <div className="grid gap-1">
                  {content.locations.map((location) => (
                    <CheckboxRow
                      key={location.id}
                      label={location.name}
                      checked={doctor.locationIds.includes(location.id)}
                      onChange={(checked) =>
                        updateDoctor(index, {
                          locationIds: checked
                            ? [...doctor.locationIds, location.id]
                            : doctor.locationIds.filter((id) => id !== location.id)
                        })
                      }
                    />
                  ))}
                  {content.locations.length === 0 && <p className="text-xs text-ink-muted">No locations configured.</p>}
                </div>
              </SubSection>
            </div>

            <p className="text-xs text-ink-muted">
              Internal ID: <code className="rounded bg-canvas px-1.5 py-0.5 font-mono">{doctor.id}</code>
            </p>
          </ItemCard>
        ))}
      </div>
    </div>
  );
}
