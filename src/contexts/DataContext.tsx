import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ChecklistItem {
  id: string;
  text: string;
  type?: 'checkbox' | 'text';
}

export interface ChecklistSpace {
  id: string;
  name: string;
  items: ChecklistItem[];
}

export interface Checklist {
  id: string;
  name: string;
  spaces: ChecklistSpace[];
}

export interface Location {
  id: string;
  name: string;
  address: string;
  qrCodeStart: string;
  qrCodeEnd: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: 'admin' | 'user';
}

export interface ServiceIssueReport {
  id: string;
  serviceId: string;
  spaceId: string | null;
  comment: string;
  photoUrl: string | null;
  createdAt: string;
}

export interface ServiceRecord {
  id: string;
  userId: string;
  locationId: string;
  checklistId: string | null;
  startTime: string;
  endTime: string | null;
  checklistResponses: Record<string, boolean | string>;
  status: 'in_progress' | 'completed';
  synced: boolean;
}

export interface SpaceTemplate {
  id: string;
  name: string;
  items: ChecklistItem[];
}

interface DataContextType {
  checklists: Checklist[];
  locations: Location[];
  services: ServiceRecord[];
  issueReports: ServiceIssueReport[];
  spaceTemplates: SpaceTemplate[];
  addChecklist: (c: Checklist) => void;
  updateChecklist: (c: Checklist) => void;
  deleteChecklist: (id: string) => void;
  addLocation: (l: Location) => void;
  updateLocation: (l: Location) => void;
  deleteLocation: (id: string) => void;
  addService: (s: ServiceRecord) => Promise<ServiceRecord | null>;
  updateService: (s: ServiceRecord) => Promise<void>;
  addIssueReport: (report: Omit<ServiceIssueReport, 'id' | 'createdAt'>, photoFile?: File | null) => Promise<ServiceIssueReport | null>;
  deleteIssueReport: (id: string) => Promise<void>;
  users: User[];
  addUser: (u: Omit<User, 'id'>) => void;
  updateUser: (u: User) => void;
  deleteUser: (id: string) => void;
  addSpaceTemplate: (t: Omit<SpaceTemplate, 'id'>) => Promise<void>;
  updateSpaceTemplate: (t: SpaceTemplate) => Promise<void>;
  deleteSpaceTemplate: (id: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | null>(null);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [issueReports, setIssueReports] = useState<ServiceIssueReport[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [spaceTemplates, setSpaceTemplates] = useState<SpaceTemplate[]>([]);

  const fetchAll = async () => {
    try {
      const [
        { data: checklistsData },
        { data: checklistSpacesData },
        { data: checklistItemsData },
        { data: locationsData },
        { data: servicesData },
        { data: issueReportsData },
        { data: usersData },
        { data: spaceTemplatesData }
      ] = await Promise.all([
        supabase.from('checklists').select('*'),
        supabase.from('checklist_spaces').select('*'),
        supabase.from('checklist_items').select('*'),
        supabase.from('locations').select('*'),
        supabase.from('services').select('*'),
        supabase.from('service_issue_reports').select('*'),
        supabase.from('profiles').select('*'),
        supabase.from('space_templates').select('*')
      ]);

      const mappedChecklists = (checklistsData || []).map((ck: any) => {
        const spaces = (checklistSpacesData || [])
          .filter((space: any) => space.checklist_id === ck.id)
          .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
          .map((space: any) => ({
            id: space.id,
            name: space.name,
            items: (checklistItemsData || [])
              .filter((item: any) => item.space_id === space.id)
              .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
              .map((item: any) => ({
                id: item.id,
                text: item.text,
                type: item.type || 'checkbox',
              }))
          }));

        return {
          id: ck.id,
          name: ck.name,
          spaces
        };
      });
      setChecklists(mappedChecklists);

      const mappedLocations = (locationsData || []).map((l: any) => ({
        id: l.id,
        name: l.name,
        address: l.address,
        qrCodeStart: l.qr_code_start,
        qrCodeEnd: l.qr_code_end
      }));
      setLocations(mappedLocations);

      const mappedServices = (servicesData || []).map((s: any) => ({
        id: s.id,
        userId: s.user_id,
        locationId: s.location_id,
        checklistId: s.checklist_id, // Mapear checklist_id do banco
        startTime: s.start_time,
        endTime: s.end_time,
        checklistResponses: s.checklist_responses || {},
        status: s.status,
        synced: s.synced
      }));
      setServices(mappedServices);

      const mappedIssueReports = (issueReportsData || []).map((r: any) => ({
        id: r.id,
        serviceId: r.service_id,
        spaceId: r.space_id,
        comment: r.comment,
        photoUrl: r.photo_url,
        createdAt: r.created_at,
      }));
      setIssueReports(mappedIssueReports);

      const mappedUsers = (usersData || []).map((u: any) => ({
        id: u.id,
        name: u.name,
        phone: u.phone,
        role: u.role || 'user'
      }));
      setUsers(mappedUsers);

      const mappedTemplates = (spaceTemplatesData || []).map((t: any) => ({
        id: t.id,
        name: t.name,
        items: (t.items || []) as ChecklistItem[],
      }));
      setSpaceTemplates(mappedTemplates);
    } catch (e) {
      console.error('Failed fetching data', e);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const addChecklist = async (c: Checklist) => {
    const { data: ck, error } = await supabase.from('checklists').insert([{ name: c.name }]).select().maybeSingle();
    if (!error && ck) {
      for (let sIdx = 0; sIdx < c.spaces.length; sIdx++) {
        const space = c.spaces[sIdx];
        const { data: sData, error: sErr } = await supabase.from('checklist_spaces').insert([{
          checklist_id: ck.id,
          name: space.name,
          sort_order: sIdx
        }]).select().maybeSingle();

        if (!sErr && sData) {
          const dbItems = space.items.map((i, idx) => ({
            checklist_id: ck.id,
            space_id: sData.id,
            text: i.text,
            sort_order: idx,
            type: i.type || 'checkbox'
          }));
          if (dbItems.length > 0) {
            await supabase.from('checklist_items').insert(dbItems);
          }
        }
      }
      fetchAll();
    }
  };

  const updateChecklist = async (c: Checklist) => {
    const { error } = await supabase.from('checklists').update({ name: c.name }).eq('id', c.id);
    if (!error) {
      // Simplificado: Remove e reinclui tudo (espaços e itens)
      await supabase.from('checklist_items').delete().eq('checklist_id', c.id);
      await supabase.from('checklist_spaces').delete().eq('checklist_id', c.id);

      for (let sIdx = 0; sIdx < c.spaces.length; sIdx++) {
        const space = c.spaces[sIdx];
        const { data: sData, error: sErr } = await supabase.from('checklist_spaces').insert([{
          checklist_id: c.id,
          name: space.name,
          sort_order: sIdx
        }]).select().maybeSingle();

        if (!sErr && sData) {
          const dbItems = space.items.map((i, idx) => ({
            checklist_id: c.id,
            space_id: sData.id,
            text: i.text,
            sort_order: idx,
            type: i.type || 'checkbox'
          }));
          if (dbItems.length > 0) {
            await supabase.from('checklist_items').insert(dbItems);
          }
        }
      }
      fetchAll();
    }
  };

  const deleteChecklist = async (id: string) => {
    await supabase.from('checklist_items').delete().eq('checklist_id', id);
    await supabase.from('checklist_spaces').delete().eq('checklist_id', id);
    await supabase.from('checklists').delete().eq('id', id);
    fetchAll();
  };

  const addLocation = async (l: Location) => {
    const { error } = await supabase.from('locations').insert([{
      name: l.name,
      address: l.address,
      qr_code_start: l.qrCodeStart,
      qr_code_end: l.qrCodeEnd
    }]);
    if (error) console.error('Error adding location:', error);
    else fetchAll();
  };

  const updateLocation = async (l: Location) => {
    await supabase.from('locations').update({
      name: l.name,
      address: l.address,
      qr_code_start: l.qrCodeStart,
      qr_code_end: l.qrCodeEnd
    }).eq('id', l.id);
    fetchAll();
  };

  const deleteLocation = async (id: string) => {
    await supabase.from('locations').delete().eq('id', id);
    fetchAll();
  };

  const addService = async (s: ServiceRecord) => {
    const { data, error } = await supabase.from('services').insert([{
      user_id: s.userId,
      location_id: s.locationId,
      checklist_id: s.checklistId,
      start_time: s.startTime,
      end_time: s.endTime,
      checklist_responses: s.checklistResponses,
      status: s.status,
      synced: true // Quando salvo no Supabase, está sincronizado
    }]).select().maybeSingle();

    if (error) {
      console.error('Error adding service:', error);
      return null;
    }

    if (data) {
      const newService: ServiceRecord = {
        id: data.id,
        userId: data.user_id,
        locationId: data.location_id,
        checklistId: data.checklist_id,
        startTime: data.start_time,
        endTime: data.end_time,
        checklistResponses: (data.checklist_responses as Record<string, boolean | string>) || {},
        status: data.status as 'in_progress' | 'completed',
        synced: data.synced
      };
      await fetchAll();
      return newService;
    }
    return null;
  };

  const updateService = async (s: ServiceRecord) => {
    const { error } = await supabase.from('services').update({
      end_time: s.endTime,
      checklist_responses: s.checklistResponses,
      status: s.status,
      synced: true
    }).eq('id', s.id);

    if (error) {
      console.error('Error updating service:', error);
      throw error;
    }
    await fetchAll();
  };

  const addIssueReport = async (
    report: Omit<ServiceIssueReport, 'id' | 'createdAt'>,
    photoFile?: File | null
  ): Promise<ServiceIssueReport | null> => {
    let photoUrl: string | null = null;

    if (photoFile) {
      try {
        const compressed = await compressImage(photoFile, 800, 0.7);
        const filePath = `${report.serviceId}/${crypto.randomUUID()}.webp`;
        const { error: uploadError } = await supabase.storage
          .from('issue-photos')
          .upload(filePath, compressed, { contentType: 'image/webp' });

        if (uploadError) {
          console.error('Error uploading photo:', uploadError);
          toast.error('Erro ao enviar foto. A ocorrência foi registrada sem foto.');
        } else {
          const { data: publicUrlData } = supabase.storage
            .from('issue-photos')
            .getPublicUrl(filePath);
          photoUrl = publicUrlData.publicUrl;
        }
      } catch (e) {
        console.error('Error compressing/uploading photo:', e);
      }
    }

    const { data, error } = await supabase.from('service_issue_reports').insert([{
      service_id: report.serviceId,
      space_id: report.spaceId,
      comment: report.comment,
      photo_url: photoUrl,
    }]).select().maybeSingle();

    if (error) {
      console.error('Error adding issue report:', error);
      return null;
    }

    if (data) {
      const newReport: ServiceIssueReport = {
        id: data.id,
        serviceId: data.service_id,
        spaceId: data.space_id,
        comment: data.comment,
        photoUrl: data.photo_url,
        createdAt: data.created_at,
      };
      await fetchAll();
      return newReport;
    }
    return null;
  };

  const deleteIssueReport = async (id: string) => {
    const report = issueReports.find(r => r.id === id);
    if (report?.photoUrl) {
      const path = report.photoUrl.split('/issue-photos/')[1];
      if (path) {
        await supabase.storage.from('issue-photos').remove([path]);
      }
    }
    await supabase.from('service_issue_reports').delete().eq('id', id);
    await fetchAll();
  };

  const compressImage = (file: File, maxDimension: number, quality: number): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const blobUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(blobUrl);
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('Could not get canvas context')); return; }
        ctx.drawImage(img, 0, 0, width, height);
        tryToBlob(canvas, quality, resolve, reject);
      };
      img.onerror = () => { URL.revokeObjectURL(blobUrl); reject(new Error('Failed to load image')); };
      img.src = blobUrl;
    });
  };

  const tryToBlob = (canvas: HTMLCanvasElement, quality: number, resolve: (blob: Blob) => void, reject: (err: Error) => void, formatIndex: number = 0) => {
    const formats = ['image/webp', 'image/jpeg', 'image/png'];
    if (formatIndex >= formats.length) {
      reject(new Error('No supported image format found'));
      return;
    }
    const mimeType = formats[formatIndex];
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else tryToBlob(canvas, quality, resolve, reject, formatIndex + 1);
    }, mimeType, quality);
  };

  const addUser = async (u: Omit<User, 'id'>) => {
    const { error } = await supabase.from('profiles').insert([{
      name: u.name,
      phone: u.phone,
      role: u.role
    }]);
    if (error) console.error('Error adding profile user:', error);
    else fetchAll();
  };

  const updateUser = async (u: User) => {
    const { error } = await supabase.from('profiles').update({
      name: u.name,
      phone: u.phone,
      role: u.role
    }).eq('id', u.id);
    if (error) console.error('Error updating profile user:', error);
    else fetchAll();
  };

  const deleteUser = async (id: string) => {
    await supabase.from('profiles').delete().eq('id', id);
    fetchAll();
  };

  const addSpaceTemplate = async (t: Omit<SpaceTemplate, 'id'>) => {
    const { error } = await supabase.from('space_templates').insert([{
      name: t.name,
      items: t.items,
    }]);
    if (error) {
      console.error('Error adding space template:', error);
      toast.error('Erro ao salvar modelo: ' + error.message);
    } else {
      toast.success('Modelo salvo com sucesso');
      fetchAll();
    }
  };

  const updateSpaceTemplate = async (t: SpaceTemplate) => {
    const { error } = await supabase.from('space_templates').update({
      name: t.name,
      items: t.items,
    }).eq('id', t.id);
    if (error) {
      console.error('Error updating space template:', error);
      toast.error('Erro ao atualizar modelo: ' + error.message);
    } else {
      toast.success('Modelo atualizado com sucesso');
      fetchAll();
    }
  };

  const deleteSpaceTemplate = async (id: string) => {
    await supabase.from('space_templates').delete().eq('id', id);
    fetchAll();
  };

  return (
    <DataContext.Provider
      value={{
        checklists,
        locations,
        services,
        issueReports,
        addChecklist,
        updateChecklist,
        deleteChecklist,
        addLocation,
        updateLocation,
        deleteLocation,
        addService,
        updateService,
        addIssueReport,
        deleteIssueReport,
        users,
        addUser,
        updateUser,
        deleteUser,
        spaceTemplates,
        addSpaceTemplate,
        updateSpaceTemplate,
        deleteSpaceTemplate,
        refreshData: fetchAll
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
};
