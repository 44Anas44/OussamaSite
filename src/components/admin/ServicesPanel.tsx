import { PlusIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import type { Service, ServiceIconKey } from '../../types/clinic';
import { btn } from '../../utils/styles';
import { moveItem, removeAt, replaceAt, slugify, uniqueId } from './adminUtils';
import {
  CheckboxRow,
  EmptyNotice,
  ItemCard,
  NumberField,
  PanelHeader,
  SelectField,
  StringListField,
  SubSection,
  TextAreaField,
  TextField
} from './AdminUI';

const iconOptions: { value: ServiceIconKey; label: string }[] = [
  { value: 'stethoscope', label: 'Stethoscope' },
  { value: 'baby', label: 'Baby / pediatrics' },
  { value: 'heart', label: 'Heart / cardiology' },
  { value: 'sparkles', label: 'Sparkles / dermatology' },
  { value: 'flask', label: 'Flask / laboratory' },
  { value: 'activity', label: 'Activity / physiotherapy' }
];

export function ServicesPanel() {
  const { content, setContent } = useSiteContent();
  const services = content.services;

  const updateService = (index: number, patch: Partial<Service>) =>
    setContent((previous) => ({
      ...previous,
      services: replaceAt(previous.services, index, { ...previous.services[index], ...patch })
    }));

  const addService = () =>
    setContent((previous) => {
      const id = uniqueId('service', previous.services.map((service) => service.id));
      const service: Service = {
        id,
        name: 'New service',
        summary: '',
        description: '',
        durationMin: 30,
        price: 0,
        icon: 'stethoscope',
        includes: ['']
      };
      return {
        ...previous,
        services: [...previous.services, service],
        locations: previous.locations.map((location) => ({
          ...location,
          serviceIds: [...location.serviceIds, id]
        }))
      };
    });

  const removeService = (index: number) => {
    const service = services[index];
    if (!service) return;
    if (!window.confirm(`Delete “${service.name}”? It will be removed from locations and team members.`)) return;
    setContent((previous) => {
      const removed = previous.services[index];
      return {
        ...previous,
        services: removeAt(previous.services, index),
        locations: previous.locations.map((location) => ({
          ...location,
          serviceIds: location.serviceIds.filter((id) => id !== removed.id)
        })),
        doctors: previous.doctors.map((doctor) => ({
          ...doctor,
          serviceIds: doctor.serviceIds.filter((id) => id !== removed.id)
        }))
      };
    });
  };

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Services"
        description="Consultations and treatments. Each service has its own price, duration and booking information."
        action={
          <button type="button" onClick={addService} className={btn('primary', 'md')}>
            <PlusIcon className="h-4 w-4" aria-hidden="true" />
            Add service
          </button>
        }
      />

      {services.length === 0 && <EmptyNotice>No services yet. Add your first consultation.</EmptyNotice>}

      <div className="space-y-3">
        {services.map((service, index) => {
          const availableAt = content.locations.filter((location) => location.serviceIds.includes(service.id));
          return (
            <ItemCard
              key={service.id}
              title={service.name}
              subtitle={service.summary}
              badge={`${service.durationMin} min · ${service.price} €`}
              onMoveUp={
                index > 0
                  ? () => setContent((previous) => ({ ...previous, services: moveItem(previous.services, index, index - 1) }))
                  : undefined
              }
              onMoveDown={
                index < services.length - 1
                  ? () => setContent((previous) => ({ ...previous, services: moveItem(previous.services, index, index + 1) }))
                  : undefined
              }
              onRemove={() => removeService(index)}
              removeLabel={`Delete ${service.name}`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Name" value={service.name} onChange={(name) => updateService(index, { name })} />
                <SelectField
                  label="Icon"
                  value={service.icon}
                  onChange={(icon) => updateService(index, { icon: icon as ServiceIconKey })}
                  options={iconOptions}
                />
                <TextField
                  label="Summary"
                  value={service.summary}
                  onChange={(summary) => updateService(index, { summary })}
                  className="sm:col-span-2"
                />
                <TextAreaField
                  label="Full description"
                  value={service.description}
                  onChange={(description) => updateService(index, { description })}
                  rows={3}
                  className="sm:col-span-2"
                />
                <NumberField
                  label="Price (€)"
                  value={service.price}
                  onChange={(price) => updateService(index, { price })}
                  min={0}
                  step={0.5}
                />
                <NumberField
                  label="Duration (minutes)"
                  value={service.durationMin}
                  onChange={(durationMin) => updateService(index, { durationMin })}
                  min={0}
                  step={5}
                />
                <div className="sm:col-span-2">
                  <CheckboxRow
                    label="Show price as “from”"
                    checked={Boolean(service.priceFrom)}
                    onChange={(priceFrom) => updateService(index, { priceFrom })}
                    hint="Useful for services whose final price depends on the tests performed."
                  />
                </div>
              </div>

              <StringListField
                label="What's included"
                values={service.includes}
                onChange={(includes) => updateService(index, { includes })}
                placeholder="e.g. Physical examination"
              />

              <SubSection title="Availability" description="Manage availability from the Locations section.">
                {availableAt.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {availableAt.map((location) => (
                      <li key={location.id} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">
                        {location.name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-ink-muted">
                    This service is not offered at any location yet. Edit a location to add it.
                  </p>
                )}
              </SubSection>

              <p className="text-xs text-ink-muted">
                Internal ID: <code className="rounded bg-canvas px-1.5 py-0.5 font-mono">{service.id}</code>
                {slugify(service.name) !== service.id ? ' · ID stays stable when the name changes.' : ''}
              </p>
            </ItemCard>
          );
        })}
      </div>
    </div>
  );
}
