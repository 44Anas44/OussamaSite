import { ClockIcon, MapPinIcon, PlusIcon } from 'lucide-react';
import { useSiteContent } from '../../contexts/SiteContentContext';
import type { ClinicLocation, OpeningHours } from '../../types/clinic';
import { btn, cn } from '../../utils/styles';
import { moveItem, removeAt, replaceAt, uniqueId } from './adminUtils';
import {
  CheckboxRow,
  EmptyNotice,
  ImageField,
  ItemCard,
  PanelHeader,
  SubSection,
  TextField
} from './AdminUI';

export function LocationsPanel() {
  const { content, setContent } = useSiteContent();
  const locations = content.locations;

  const updateLocation = (index: number, patch: Partial<ClinicLocation>) =>
    setContent((previous) => ({
      ...previous,
      locations: replaceAt(previous.locations, index, { ...previous.locations[index], ...patch })
    }));

  const updateHours = (locationIndex: number, hourIndex: number, patch: Partial<OpeningHours>) =>
    setContent((previous) => ({
      ...previous,
      locations: previous.locations.map((location, index) => {
        if (index !== locationIndex) return location;
        return {
          ...location,
          hours: replaceAt(location.hours, hourIndex, { ...location.hours[hourIndex], ...patch })
        };
      })
    }));

  const addLocation = () => {
    setContent((previous) => {
      const id = uniqueId('location', previous.locations.map((location) => location.id));
      const location: ClinicLocation = {
        id,
        name: 'New location',
        label: `Location ${previous.locations.length + 1}`,
        address: '',
        city: '',
        phone: '',
        email: '',
        transit: '',
        image: '',
        hours: [
          { days: 'Mon – Fri', hours: '09:00 – 18:00' },
          { days: 'Saturday', hours: 'Closed' },
          { days: 'Sunday', hours: 'Closed' }
        ],
        serviceIds: previous.services.map((service) => service.id)
      };
      return {
        ...previous,
        locations: [...previous.locations, location],
        products: previous.products.map((product) => ({
          ...product,
          stock: { ...product.stock, [id]: 0 }
        }))
      };
    });
  };

  const removeLocation = (index: number) => {
    const location = locations[index];
    if (!location) return;
    if (
      !window.confirm(
        `Delete “${location.name}”? Products will lose their stock entry for this location and it will be removed from the team.`
      )
    ) {
      return;
    }
    setContent((previous) => {
      const removed = previous.locations[index];
      return {
        ...previous,
        locations: removeAt(previous.locations, index),
        doctors: previous.doctors.map((doctor) => ({
          ...doctor,
          locationIds: doctor.locationIds.filter((id) => id !== removed.id)
        })),
        products: previous.products.map((product) => {
          const stock = { ...product.stock };
          delete stock[removed.id];
          return { ...product, stock };
        })
      };
    });
  };

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Locations"
        description="Every clinic address, phone number, opening hours and the services offered there."
        action={
          <button type="button" onClick={addLocation} className={btn('primary', 'md')}>
            <PlusIcon className="h-4 w-4" aria-hidden="true" />
            Add location
          </button>
        }
      />

      {locations.length === 0 && <EmptyNotice>No locations yet. Add the first clinic to get started.</EmptyNotice>}

      <div className="space-y-3">
        {locations.map((location, index) => (
          <ItemCard
            key={location.id}
            title={location.name}
            subtitle={`${location.address}${location.city ? `, ${location.city}` : ''}`}
            badge={location.label}
            onMoveUp={index > 0 ? () => setContent((previous) => ({ ...previous, locations: moveItem(previous.locations, index, index - 1) })) : undefined}
            onMoveDown={
              index < locations.length - 1
                ? () => setContent((previous) => ({ ...previous, locations: moveItem(previous.locations, index, index + 1) }))
                : undefined
            }
            onRemove={() => removeLocation(index)}
            removeLabel={`Delete ${location.name}`}>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Name" value={location.name} onChange={(name) => updateLocation(index, { name })} />
              <TextField label="Label" value={location.label} onChange={(label) => updateLocation(index, { label })} />
              <TextField label="Address" value={location.address} onChange={(address) => updateLocation(index, { address })} />
              <TextField label="City / postcode" value={location.city} onChange={(city) => updateLocation(index, { city })} />
              <TextField label="Phone" value={location.phone} onChange={(phone) => updateLocation(index, { phone })} />
              <TextField
                label="Email"
                type="email"
                value={location.email}
                onChange={(email) => updateLocation(index, { email })}
              />
              <TextField
                label="Public transport"
                value={location.transit}
                onChange={(transit) => updateLocation(index, { transit })}
                hint="e.g. Metro A · Cordeliers"
                className="sm:col-span-2"
              />
              <ImageField
                label="Location photo"
                value={location.image ?? ''}
                onChange={(image) => updateLocation(index, { image })}
                hint="Optional. Replaces the stylised map on the Locations page. Upload a photo or paste a URL."
                className="sm:col-span-2"
              />
            </div>

            <SubSection title="Opening hours" description="Shown on the location page and at the booking step.">
              <div className="space-y-2">
                {location.hours.length === 0 && (
                  <p className="text-xs text-ink-muted">No opening hours. Add a row below.</p>
                )}
                {location.hours.map((row, hourIndex) => (
                  <div key={`${location.id}-hour-${hourIndex}`} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <TextField
                      label="Days"
                      value={row.days}
                      onChange={(days) => updateHours(index, hourIndex, { days })}
                      className="flex-1"
                    />
                    <TextField
                      label="Hours"
                      value={row.hours}
                      onChange={(hours) => updateHours(index, hourIndex, { hours })}
                      className="flex-1"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setContent((previous) => ({
                          ...previous,
                          locations: previous.locations.map((item, i) =>
                            i === index ? { ...item, hours: removeAt(item.hours, hourIndex) } : item
                          )
                        }))
                      }
                      className={cn(btn('ghost', 'sm'), 'mb-0.5 shrink-0 text-danger-700')}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setContent((previous) => ({
                    ...previous,
                    locations: previous.locations.map((item, i) =>
                      i === index ? { ...item, hours: [...item.hours, { days: '', hours: '' }] } : item
                    )
                  }))
                }
                className={cn(btn('secondary', 'sm'), 'mt-3')}>
                <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Add hours row
              </button>
            </SubSection>

            <SubSection
              title="Services offered here"
              description="Controls which services can be booked at this location.">
              <div className="grid gap-1 sm:grid-cols-2">
                {content.services.map((service) => (
                  <CheckboxRow
                    key={service.id}
                    label={service.name}
                    checked={location.serviceIds.includes(service.id)}
                    onChange={(checked) =>
                      updateLocation(index, {
                        serviceIds: checked
                          ? [...location.serviceIds, service.id]
                          : location.serviceIds.filter((id) => id !== service.id)
                      })
                    }
                  />
                ))}
                {content.services.length === 0 && (
                  <p className="text-xs text-ink-muted">Add services first to assign them to a location.</p>
                )}
              </div>
            </SubSection>

            <p className="flex items-center gap-1.5 text-xs text-ink-muted">
              <MapPinIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Internal ID: <code className="rounded bg-canvas px-1.5 py-0.5 font-mono">{location.id}</code>
            </p>
            <p className="flex items-center gap-1.5 text-xs text-ink-muted">
              <ClockIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Changes to hours are reflected in the booking calendar description.
            </p>
          </ItemCard>
        ))}
      </div>
    </div>
  );
}
