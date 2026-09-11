import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { Search, Calendar as CalendarIcon, MapPin, Clock } from 'lucide-react';

interface RouteSearchProps {
  onSearch: (params: {
    from: string;
    to: string;
    date: Date | undefined;
    time: string;
    transportType: string;
  }) => void;
}

export function RouteSearch({ onSearch }: RouteSearchProps) {
  const { t } = useTranslation();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState('');
  const [transportType, setTransportType] = useState('all');
  
  // Options for time selection
  const timeOptions = [
    '6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', 
    '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM',
    '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', 
    '9:00 PM', '10:00 PM'
  ];

  // Handle search submission
  const handleSearch = () => {
    onSearch({
      from,
      to,
      date,
      time,
      transportType
    });
  };

  // Set today's date as default
  useEffect(() => {
    setDate(new Date());
  }, []);

  return (
    <Card className="shadow-lg ring-1 ring-border/10 transition-all duration-300 hover:shadow-xl bg-background/60 backdrop-blur-sm">
      <CardContent className="pt-5 pb-4">
        <Tabs defaultValue="route" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="route">{t('routes.routeSearch')}</TabsTrigger>
            <TabsTrigger value="stop">{t('routes.stopSearch')}</TabsTrigger>
          </TabsList>
          
          <TabsContent value="route" className="space-y-3">
            <div className="flex flex-col md:flex-row gap-2">
              <div className="flex gap-2 flex-grow">
                <div className="relative w-full">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder={t('routes.fromLocation')}
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="pl-9 bg-background/90 rounded-md h-10"
                  />
                </div>
                <div className="relative w-full">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder={t('routes.toLocation')}
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="pl-9 bg-background/90 rounded-md h-10"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row gap-2">
              <div className="flex gap-2 flex-grow">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="justify-start text-left bg-background/90 rounded-md h-10 w-full md:w-1/3"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, 'PPP') : <span>{t('routes.selectDate')}</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                
                <div className="flex items-center w-full md:w-1/3 relative">
                  <Clock className="absolute left-3 z-10 h-4 w-4 text-muted-foreground" />
                  <Select value={time} onValueChange={setTime}>
                    <SelectTrigger className="bg-background/90 rounded-md h-10 pl-9">
                      <SelectValue placeholder={t('routes.selectTime')} />
                    </SelectTrigger>
                    <SelectContent>
                      {timeOptions.map((option) => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <Select value={transportType} onValueChange={setTransportType}>
                  <SelectTrigger className="bg-background/90 rounded-md h-10 w-full md:w-1/3">
                    <SelectValue placeholder={t('routes.transportType')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('routes.allTransport')}</SelectItem>
                    <SelectItem value="bus">{t('routes.busOnly')}</SelectItem>
                    <SelectItem value="train">{t('routes.trainOnly')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button 
                variant="default" 
                className="rounded-md h-10 px-4 md:w-auto shadow-sm hover:shadow transition-all bg-primary"
                onClick={handleSearch}
              >
                <Search className="h-4 w-4 mr-2" />
                {t('routes.search')}
              </Button>
            </div>
          </TabsContent>
          
          <TabsContent value="stop" className="space-y-3">
            <div className="flex flex-col md:flex-row gap-2">
              <div className="relative flex-grow">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder={t('routes.searchStop')}
                  className="pl-9 bg-background/90 rounded-md h-10"
                />
              </div>
              
              <Button 
                variant="default" 
                className="rounded-md h-10 px-4 md:w-auto shadow-sm hover:shadow transition-all bg-primary"
              >
                <Search className="h-4 w-4 mr-2" />
                {t('routes.search')}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}